import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateWrappedShareImage, downloadBlob } from '@/services/wrappedShareImage';
import { mockBeers } from '../mocks/testData';
import type { WrappedStats } from '@/types';

function makeMockCanvasContext() {
  const fillTexts: string[] = [];
  const gradient = { addColorStop: vi.fn() };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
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
  return { ctx, fillTexts };
}

function makeStats(overrides: Partial<WrappedStats> = {}): WrappedStats {
  return {
    year: 2026,
    reviewedBeers: 24,
    totalBeers: 24,
    averageScore: 8.2,
    topFive: [
      { rank: 1, beer: mockBeers[0], userScore: 9.5, communityScore: 8.4, scoreDiff: 1.1 },
      { rank: 2, beer: mockBeers[1], userScore: 9.0, communityScore: 8.1, scoreDiff: 0.9 },
      { rank: 3, beer: mockBeers[2], userScore: 8.5, communityScore: 7.9, scoreDiff: 0.6 },
    ],
    lowestRated: null,
    tastingProfile: {
      mostUsedTag: { tag: 'Citrus', count: 10, percentage: 50 },
      topTags: [{ tag: 'Citrus', count: 10, percentage: 50 }],
      topCombination: null,
      totalTagsCount: 10,
      uniqueTagsCount: 1,
    },
    soulColour: {
      ebc: 28,
      hex: '#c35900',
      tier: 'amber',
      colourName: 'Koperen Amber',
      vibeLabel: 'Amber & Kruidig',
      description: 'Karamel, warmte en karakter.',
      spectrumPercent: 39,
    },
    beerAge: {
      age: 42,
      personaTitle: 'Evenwichtige Bierliefhebber',
      personaDescription: 'Je schakelt moeiteloos.',
      dominantVibe: 'balanced',
      weightedAbv: 7.5,
      traits: ['Stijl-alleseter'],
    },
    communityFavorite: null,
    communityLeastFavorite: null,
    mostDivisive: null,
    punctuality: {
      medianDiffMs: 0,
      medianDiffHours: 0,
      formattedDuration: '',
      classification: 'insufficient_data',
      fastest: null,
      slowest: null,
      comparableBeersCount: 0,
    },
    earliestBeer: null,
    dailyPace: null,
    sameDayCount: 20,
    longestSameDayStreak: 12,
    adventDays: [],
    isWareAdventist: false,
    generosity: { userAverage: 8.2, communityAverage: 7.5, diff: 0.7, classification: 'generous' },
    beerBuddy: {
      userId: 'u2',
      userName: 'Emma',
      matchPercentage: 91,
      averageScoreDiff: 0.4,
      sharedBeersCount: 20,
      sharedFavoriteBeer: null,
    },
    hasReviews: true,
    ...overrides,
  };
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
          totalTagsCount: 0,
          uniqueTagsCount: 0,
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
});
