import { describe, it, expect } from 'vitest';
import {
  DEFAULT_BRAND_CONFIG,
  buildBrandThemeCss,
  getBrandSlug,
  resolveBrandConfig,
} from '@/services/brand';

describe('brand config (build-time)', () => {
  it('resolves valid env overrides and falls back on invalid hex colors', () => {
    const resolved = resolveBrandConfig({
      BRAND_NAME: 'Egel Bier Adventbox',
      BRAND_SHORT_NAME: 'Egel Bier',
      BRAND_BADGE: 'EGEL',
      BRAND_TAGLINE: '24 Dagen Egelbier',
      THEME_PRIMARY: '#16a34a',
      THEME_SECONDARY: 'javascript:alert(1)',
      THEME_ACCENT: '#38bdf8',
    });

    expect(resolved.name).toBe('Egel Bier Adventbox');
    expect(resolved.shortName).toBe('Egel Bier');
    expect(resolved.theme.primary).toBe('#16a34a');
    expect(resolved.theme.secondary).toBe(DEFAULT_BRAND_CONFIG.theme.secondary);
    expect(resolved.theme.accent).toBe('#38bdf8');
    expect(getBrandSlug(resolved.shortName)).toBe('egel-bier');
  });

  it('emits CSS custom properties and derives Tailwind amber shades when primary changes', () => {
    const css = buildBrandThemeCss({
      ...DEFAULT_BRAND_CONFIG.theme,
      primary: '#e11d48',
      secondary: '#be123c',
    });

    expect(css).toContain('--color-primary: #e11d48;');
    expect(css).toContain('--color-secondary: #be123c;');
    expect(css).toContain('--color-amber-500: #e11d48;');
    expect(css).toContain('--color-amber-600: #be123c;');
    expect(css).toContain('color-mix(in oklch, #e11d48');
  });

  it('omits amber overrides when primary stays at the default amber', () => {
    const css = buildBrandThemeCss(DEFAULT_BRAND_CONFIG.theme);
    expect(css).toContain('--color-primary: #f59e0b;');
    expect(css).not.toContain('--color-amber-500');
  });
});
