import { describe, it, expect } from 'vitest';
import {
  DEFAULT_BRAND_CONFIG,
  buildBrandThemeCss,
  getBrandSlug,
  resolveBrandConfig,
  resolveBrandId,
  resolveMascotAssetUrl,
} from '@/services/brand';

describe('brand config (build-time)', () => {
  it('derives full Adventbox name from brand.json and falls back on invalid hex colors', () => {
    const resolved = resolveBrandConfig({
      name: 'Egel Bier',
      tagline: '24 Dagen Egelbier',
      theme: {
        primary: '#16a34a',
        secondary: 'javascript:alert(1)',
        accent: '#38bdf8',
      },
    });

    expect(resolved.name).toBe('Egel Bier Adventbox');
    expect(resolved.shortName).toBe('Egel Bier');
    expect(resolved.theme.primary).toBe('#16a34a');
    expect(resolved.theme.secondary).toBe(DEFAULT_BRAND_CONFIG.theme.secondary);
    expect(resolved.theme.accent).toBe('#38bdf8');
    expect(getBrandSlug(resolved.shortName)).toBe('egel-bier');
  });

  it('validates BRAND id and falls back to default on unsafe values', () => {
    expect(resolveBrandId('egelbier')).toBe('egelbier');
    expect(resolveBrandId('my-brand_2')).toBe('my-brand_2');
    expect(resolveBrandId('../etc')).toBe('default');
    expect(resolveBrandId('')).toBe('default');
    expect(resolveBrandId(undefined)).toBe('default');
  });

  it('resolves locale from brand.json and falls back to nl on unsupported locales', () => {
    expect(resolveBrandConfig({ locale: 'en' }).locale).toBe('en');
    expect(resolveBrandConfig({ locale: 'en-US' }).locale).toBe('en');
    expect(resolveBrandConfig({ locale: 'de' }).locale).toBe('nl');
    expect(resolveBrandConfig({}).locale).toBe('nl');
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

  it('resolves mascot assets with pose override > single-logo fallback > default mascot', () => {
    expect(resolveMascotAssetUrl('toast', { customMascotPoses: [] })).toBe('/mascot/toast.svg');
    expect(
      resolveMascotAssetUrl('toast', { fallbackLogoUrl: '/logo.svg', customMascotPoses: [] }),
    ).toBe('/logo.svg');
    expect(
      resolveMascotAssetUrl('toast', {
        fallbackLogoUrl: '/logo.svg',
        customMascotPoses: ['toast'],
      }),
    ).toBe('/mascot/toast.svg');
  });

  it('resolves optional bannerSubtitle when non-empty and leaves undefined when blank or omitted', () => {
    expect(resolveBrandConfig({ bannerSubtitle: '  12 Dagen Bier  ' }).bannerSubtitle).toBe(
      '12 Dagen Bier',
    );
    expect(resolveBrandConfig({ bannerSubtitle: '   ' }).bannerSubtitle).toBeUndefined();
    expect(resolveBrandConfig({}).bannerSubtitle).toBeUndefined();
  });
});
