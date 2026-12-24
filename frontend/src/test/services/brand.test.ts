import { describe, it, expect } from 'vitest';
import {
  DEFAULT_BRAND_CONFIG,
  DEFAULT_TAGLINE_BY_LOCALE,
  buildBrandThemeCss,
  getBrandSlug,
  resolveBrandConfig,
  resolveBrandId,
  resolveBrandTimezone,
  resolveMascotAssetUrl,
  transformBrandIndexHtml,
} from '@/services/brand';
import nlMessages from '@/locales/nl.json';
import enMessages from '@/locales/en.json';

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

  it('resolves locale from brand.json, uses locale-matched default tagline, and falls back to nl on unsupported locales', () => {
    expect(resolveBrandConfig({ locale: 'en' }).locale).toBe('en');
    expect(resolveBrandConfig({ locale: 'en' }).tagline).toBe(DEFAULT_TAGLINE_BY_LOCALE.en);
    expect(resolveBrandConfig({ locale: 'en-US' }).locale).toBe('en');
    expect(resolveBrandConfig({ locale: 'de' }).locale).toBe('nl');
    expect(resolveBrandConfig({}).locale).toBe('nl');
    expect(resolveBrandConfig({}).tagline).toBe(DEFAULT_TAGLINE_BY_LOCALE.nl);
  });

  it('resolves and validates timezone from brand.json with Europe/Amsterdam fallback', () => {
    for (const valid of [
      'America/New_York',
      'Asia/Tokyo',
      'UTC',
      'Etc/UTC',
      'Asia/Kolkata',
      'Europe/Kyiv',
    ]) {
      expect(resolveBrandTimezone(valid)).toBe(valid);
    }
    expect(resolveBrandConfig({ timezone: 'Asia/Tokyo' }).timezone).toBe('Asia/Tokyo');

    for (const invalid of [
      'Invalid/Zone',
      'Local',
      '+02:00',
      'america/new_york',
      'America/New_york',
      '',
      undefined,
    ]) {
      expect(resolveBrandTimezone(invalid)).toBe('Europe/Amsterdam');
    }
    expect(resolveBrandConfig({}).timezone).toBe('Europe/Amsterdam');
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

  it('resolves wrapped boolean from brand.json and defaults to true when omitted or invalid', () => {
    expect(resolveBrandConfig({}).wrapped).toBe(true);
    expect(resolveBrandConfig({ wrapped: true }).wrapped).toBe(true);
    expect(resolveBrandConfig({ wrapped: false }).wrapped).toBe(false);
    expect(resolveBrandConfig({ wrapped: 'false' as unknown as boolean }).wrapped).toBe(true);
  });

  it('transforms HTML title, meta description, and OG tags using branding and locale', () => {
    const baseHtml = `<!doctype html>
<html lang="nl" data-theme="egelbier">
  <head>
    <meta name="theme-color" content="#130f0c" />
    <title>Bier Adventbox | 24 Dagen Handgekozen Biergenot</title>
    <meta
      name="description"
      content="Ontdek unieke handgekozen speciaalbieren tot aan Kerstmis met de Bier Adventbox"
    />
    <meta property="og:locale" content="nl_NL" />
    <meta property="og:title" content="Bier Adventbox" />
    <meta
      property="og:description"
      content="Ontdek unieke handgekozen speciaalbieren tot aan Kerstmis met de Bier Adventbox"
    />
  </head>
</html>`;

    const nlBrand = resolveBrandConfig({});
    const nlHtml = transformBrandIndexHtml(baseHtml, nlBrand, nlMessages.meta.description);
    expect(nlHtml).toContain('<html lang="nl"');
    expect(nlHtml).toContain('<meta property="og:locale" content="nl_NL" />');
    expect(nlHtml).toContain(
      '<title>Speciaalbier Adventbox | 24 Dagen Handgekozen Biergenot</title>',
    );
    expect(nlHtml).toContain(
      '<meta property="og:title" content="Speciaalbier Adventbox | 24 Dagen Handgekozen Biergenot" />',
    );
    expect(nlHtml).toContain(
      'content="Ontdek unieke handgekozen speciaalbieren tot aan Kerstmis met de Speciaalbier Adventbox"',
    );

    const egelBrand = resolveBrandConfig({
      name: 'Egel Bier',
      tagline: '24 Dagen Handgekozen Biergenot',
      bannerSubtitle: '24 dagen aftellen naar Kerstmis met handgekozen speciaalbieren',
      locale: 'nl',
    });
    const egelHtml = transformBrandIndexHtml(baseHtml, egelBrand, nlMessages.meta.description);
    expect(egelHtml).toContain(
      '<meta name="description" content="Egel Bier Adventbox — 24 dagen aftellen naar Kerstmis met handgekozen speciaalbieren" />',
    );
    expect(egelHtml).toContain(
      '<meta property="og:description" content="Egel Bier Adventbox — 24 dagen aftellen naar Kerstmis met handgekozen speciaalbieren" />',
    );

    const enBrand = resolveBrandConfig({ name: 'Hop Club', locale: 'en' });
    const enHtml = transformBrandIndexHtml(baseHtml, enBrand, enMessages.meta.description);
    expect(enHtml).toContain('<html lang="en"');
    expect(enHtml).toContain('<meta property="og:locale" content="en_US" />');
    expect(enHtml).toContain(
      '<title>Hop Club Adventbox | Exclusive craft beer advent calendar</title>',
    );
    expect(enHtml).toContain(
      '<meta property="og:title" content="Hop Club Adventbox | Exclusive craft beer advent calendar" />',
    );
    expect(enHtml).toContain(
      'content="Discover unique handpicked craft beers counting down to Christmas with Hop Club Adventbox"',
    );
    expect(enHtml).not.toContain('Ontdek');
    expect(enHtml).not.toContain('24 Dagen');
  });
});
