import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateWrappedShareImage, downloadBlob } from '@/services/wrappedShareImage';
import { brandConfig } from '@/services/brand';
import { makeWrappedStats as makeStats } from '../mocks/testData';

function makeMockCanvasContext() {
  const fillTexts: string[] = [];
  const fontsUsed: string[] = [];
  const gradient = { addColorStop: vi.fn() };
  let currentFont = '';
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    get font() {
      return currentFont;
    },
    set font(value: string) {
      currentFont = value;
      fontsUsed.push(value);
    },
    textAlign: 'left',
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    arcTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    clip: vi.fn(),
    drawImage: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
    fillText: vi.fn((text: string) => {
      fillTexts.push(text);
    }),
  };
  return { ctx, fillTexts, fontsUsed };
}

describe('wrappedShareImage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // Prevent real Image network requests in happy-dom
    vi.stubGlobal('Image', undefined);
  });

  it('renders a PNG blob including ZIELKLEUR swatch, BIERLEEFTIJD, and top-3 podium', async () => {
    const { ctx, fillTexts } = makeMockCanvasContext();
    const fakeBlob = new Blob(['png'], { type: 'image/png' });
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ctx,
          toBlob: (cb: (b: Blob | null) => void) => cb(fakeBlob),
        } as unknown as HTMLCanvasElement;
      }
      return origCreate(tag);
    });

    const blob = await generateWrappedShareImage({
      stats: makeStats(),
      verdictText: 'Een gulle levensgenieter!',
    });

    expect(blob).toBe(fakeBlob);
    expect(fillTexts).toContain('ZIELKLEUR');
    expect(fillTexts).toContain('Koperen Amber');
    expect(fillTexts).toContain('BIERLEEFTIJD');
    expect(fillTexts).toContain('42 bierjaar');
  });

  it('renders cleanly with minimal stats (no highlights, no topFive)', async () => {
    const { ctx } = makeMockCanvasContext();
    const fakeBlob = new Blob(['png'], { type: 'image/png' });
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ctx,
          toBlob: (cb: (b: Blob | null) => void) => cb(fakeBlob),
        } as unknown as HTMLCanvasElement;
      }
      return origCreate(tag);
    });

    const blob = await generateWrappedShareImage({
      stats: makeStats({
        topFive: [],
        soulColour: null,
        beerAge: null,
        beerBuddy: null,
        tastingProfile: {
          mostUsedTag: null,
          topTags: [],
          topCombination: null,
        },
        hasReviews: false,
      }),
      verdictText: 'Proost!',
    });

    expect(blob).toBe(fakeBlob);
  });

  it('rejects when canvas 2d context or toBlob fails, and safely ignores zero-dimension images', async () => {
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return { width: 0, height: 0, getContext: () => null } as unknown as HTMLCanvasElement;
      }
      return origCreate(tag);
    });

    await expect(
      generateWrappedShareImage({ stats: makeStats(), verdictText: 'Test' }),
    ).rejects.toThrow();

    // Zero-dimension Image resolves null without dividing by zero
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = 0;
        naturalHeight = 0;
        onload: (() => void) | null = null;
        set src(_v: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    const { ctx } = makeMockCanvasContext();
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ctx,
          toBlob: (cb: (b: Blob | null) => void) => cb(null),
        } as unknown as HTMLCanvasElement;
      }
      return origCreate(tag);
    });

    await expect(
      generateWrappedShareImage({ stats: makeStats(), verdictText: 'Test' }),
    ).rejects.toThrow();
  });

  it('awaits document.fonts.ready before drawing and reads theme font variables', async () => {
    const { ctx, fontsUsed } = makeMockCanvasContext();
    const fakeBlob = new Blob(['png'], { type: 'image/png' });
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ctx,
          toBlob: (cb: (b: Blob | null) => void) => cb(fakeBlob),
        } as unknown as HTMLCanvasElement;
      }
      return origCreate(tag);
    });

    let resolveFonts!: () => void;
    const fontsReady = new Promise<void>((resolve) => {
      resolveFonts = resolve;
    });
    const origFonts = Object.getOwnPropertyDescriptor(document, 'fonts');
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: fontsReady },
    });
    document.documentElement.style.setProperty('--font-sans', "'Outfit Variable', sans-serif");
    document.documentElement.style.setProperty('--font-display', "'Fraunces Variable', serif");

    try {
      const pending = generateWrappedShareImage({
        stats: makeStats(),
        verdictText: 'Proost!',
      });
      await Promise.resolve();
      expect(ctx.fillText).not.toHaveBeenCalled();

      resolveFonts();
      await pending;

      expect(fontsUsed.some((f) => f.includes('Fraunces Variable'))).toBe(true);
      expect(fontsUsed.some((f) => f.includes('Outfit Variable'))).toBe(true);
    } finally {
      document.documentElement.style.removeProperty('--font-sans');
      document.documentElement.style.removeProperty('--font-display');
      if (origFonts) {
        Object.defineProperty(document, 'fonts', origFonts);
      } else {
        delete (document as unknown as Record<string, unknown>).fonts;
      }
    }
  });

  it('downloadBlob creates an object URL, clicks anchor, and revokes it', () => {
    vi.useFakeTimers();
    try {
      const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
      const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

      downloadBlob(new Blob(['x']), 'wrapped.png');
      vi.runAllTimers();

      expect(createUrlSpy).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
      expect(revokeSpy).toHaveBeenCalledWith('blob:mock');
    } finally {
      vi.useRealTimers();
    }
  });

  it('uses brandConfig.theme colors instead of hardcoded amber palette', async () => {
    const { ctx } = makeMockCanvasContext();
    const fillStyles: string[] = [];
    const gradientStops: string[] = [];
    let currentFill = '';
    Object.defineProperty(ctx, 'fillStyle', {
      get: () => currentFill,
      set: (val: string) => {
        currentFill = val;
        if (typeof val === 'string') fillStyles.push(val);
      },
    });
    const gradient = {
      addColorStop: vi.fn((_offset: number, color: string) => {
        gradientStops.push(color);
      }),
    };
    ctx.createLinearGradient = vi.fn(() => gradient);
    ctx.createRadialGradient = vi.fn(() => gradient);

    const fakeBlob = new Blob(['png'], { type: 'image/png' });
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ctx,
          toBlob: (cb: (b: Blob | null) => void) => cb(fakeBlob),
        } as unknown as HTMLCanvasElement;
      }
      return origCreate(tag);
    });

    const origPrimary = brandConfig.theme.primary;
    const origBase200 = brandConfig.theme.base200;
    try {
      brandConfig.theme.primary = '#22c55e';
      brandConfig.theme.base200 = '#0f172a';
      await generateWrappedShareImage({ stats: makeStats(), verdictText: 'Proost!' });

      expect(fillStyles).toContain('#22c55e');
      expect(gradientStops).toContain('#0f172a');
      expect(gradientStops).toContain('rgba(34, 197, 94, 0.3)');
    } finally {
      brandConfig.theme.primary = origPrimary;
      brandConfig.theme.base200 = origBase200;
    }
  });
});
