export const SUPPORTED_LOCALES = ['nl', 'en'] as const;
export type BrandLocale = (typeof SUPPORTED_LOCALES)[number];

export const INTL_LOCALE_MAP: Record<BrandLocale, string> = {
  nl: 'nl-NL',
  en: 'en-US',
};

export interface BrandTheme {
  primary: string;
  secondary: string;
  accent: string;
  base100: string;
  base200: string;
  base300: string;
  baseContent: string;
}

export interface BrandJsonConfig {
  name?: string;
  tagline?: string;
  bannerSubtitle?: string;
  locale?: string;
  timezone?: string;
  wrapped?: boolean;
  theme?: Partial<BrandTheme>;
}

export interface BrandAssetsConfig {
  /** Single-logo fallback (e.g. '/logo.svg' or '/logo.png') when a custom brand provides a logo without all 6 mascot poses. */
  fallbackLogoUrl?: string;
  /** Pose names explicitly provided in the custom brand's mascot/ directory (e.g. ['standing', 'toast']). */
  customMascotPoses: string[];
}

export interface BrandConfig {
  name: string;
  shortName: string;
  tagline: string;
  bannerSubtitle?: string;
  locale: BrandLocale;
  timezone: string;
  wrapped: boolean;
  theme: BrandTheme;
  assets: BrandAssetsConfig;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const BRAND_ID_RE = /^[a-zA-Z0-9_-]+$/;
const IANA_TIMEZONE_RE = /^[A-Z][A-Za-z0-9_+-]*(?:\/[A-Z][A-Za-z0-9_+-]*)*$/;

export const DEFAULT_TAGLINE_BY_LOCALE: Record<BrandLocale, string> = {
  nl: '24 Dagen Handgekozen Biergenot',
  en: 'Exclusive craft beer advent calendar',
};

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  name: 'Speciaalbier Adventbox',
  shortName: 'Speciaalbier',
  tagline: DEFAULT_TAGLINE_BY_LOCALE.nl,
  locale: 'nl',
  timezone: 'Europe/Amsterdam',
  wrapped: true,
  theme: {
    primary: '#f59e0b',
    secondary: '#d97706',
    accent: '#10b981',
    base100: '#1a1511',
    base200: '#130f0c',
    base300: '#0a0806',
    baseContent: '#fdfbf7',
  },
  assets: {
    customMascotPoses: [],
  },
};

function pickHex(val: unknown, fallback: string): string {
  return typeof val === 'string' && HEX_COLOR_RE.test(val.trim()) ? val.trim() : fallback;
}

function pickString(val: unknown, fallback: string): string {
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : fallback;
}

function pickOptionalString(val: unknown): string | undefined {
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : undefined;
}

function pickBoolean(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

export function resolveBrandId(val: unknown): string {
  if (typeof val !== 'string') return 'default';
  const trimmed = val.trim();
  return BRAND_ID_RE.test(trimmed) ? trimmed : 'default';
}

export function resolveBrandLocale(val: unknown): BrandLocale {
  if (typeof val !== 'string') return DEFAULT_BRAND_CONFIG.locale;
  const normalized = val.trim().toLowerCase().split(/[-_]/)[0];
  return (SUPPORTED_LOCALES as readonly string[]).includes(normalized)
    ? (normalized as BrandLocale)
    : DEFAULT_BRAND_CONFIG.locale;
}

export function resolveBrandTimezone(val: unknown): string {
  if (typeof val !== 'string') return DEFAULT_BRAND_CONFIG.timezone;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === 'local' || !IANA_TIMEZONE_RE.test(trimmed)) {
    return DEFAULT_BRAND_CONFIG.timezone;
  }
  try {
    const resolved = new Intl.DateTimeFormat('en-US', {
      timeZone: trimmed,
    }).resolvedOptions().timeZone;
    // Reject wrong casing (e.g. "America/New_york") because PocketBase's Timezone lookup is case-sensitive
    if (resolved.toLowerCase() === trimmed.toLowerCase() && resolved !== trimmed) {
      return DEFAULT_BRAND_CONFIG.timezone;
    }
    return trimmed;
  } catch {
    return DEFAULT_BRAND_CONFIG.timezone;
  }
}

export function resolveBrandConfig(
  brandJson: BrandJsonConfig = {},
  assets: BrandAssetsConfig = DEFAULT_BRAND_CONFIG.assets,
): BrandConfig {
  const shortName = pickString(brandJson.name, DEFAULT_BRAND_CONFIG.shortName);
  const name = shortName.toLowerCase().includes('advent') ? shortName : `${shortName} Adventbox`;
  const locale = resolveBrandLocale(brandJson.locale);
  const themeJson = brandJson.theme ?? {};
  return {
    name,
    shortName,
    tagline: pickString(brandJson.tagline, DEFAULT_TAGLINE_BY_LOCALE[locale]),
    bannerSubtitle: pickOptionalString(brandJson.bannerSubtitle),
    locale,
    timezone: resolveBrandTimezone(brandJson.timezone),
    wrapped: pickBoolean(brandJson.wrapped, DEFAULT_BRAND_CONFIG.wrapped),
    theme: {
      primary: pickHex(themeJson.primary, DEFAULT_BRAND_CONFIG.theme.primary),
      secondary: pickHex(themeJson.secondary, DEFAULT_BRAND_CONFIG.theme.secondary),
      accent: pickHex(themeJson.accent, DEFAULT_BRAND_CONFIG.theme.accent),
      base100: pickHex(themeJson.base100, DEFAULT_BRAND_CONFIG.theme.base100),
      base200: pickHex(themeJson.base200, DEFAULT_BRAND_CONFIG.theme.base200),
      base300: pickHex(themeJson.base300, DEFAULT_BRAND_CONFIG.theme.base300),
      baseContent: pickHex(themeJson.baseContent, DEFAULT_BRAND_CONFIG.theme.baseContent),
    },
    assets,
  };
}

/**
 * Resolves the asset URL for a mascot pose:
 * 1. If the custom brand explicitly provides mascot/<pose>.svg, use '/mascot/<pose>.svg'.
 * 2. Else if the custom brand provides a single fallback logo (logo.svg / logo.png), use it.
 * 3. Otherwise fall back to the default '/mascot/<pose>.svg'.
 */
export function resolveMascotAssetUrl(
  pose: string,
  assets: BrandAssetsConfig = brandConfig.assets,
): string {
  if (assets.customMascotPoses.includes(pose)) {
    return `/mascot/${pose}.svg`;
  }
  if (assets.fallbackLogoUrl) {
    return assets.fallbackLogoUrl;
  }
  return `/mascot/${pose}.svg`;
}

/**
 * Generates build-time :root CSS variable overrides compiled directly into the stylesheet.
 * When theme.primary differs from the default amber, derives Tailwind v4 --color-amber-* shades too.
 */
export function buildBrandThemeCss(theme: BrandTheme): string {
  const vars = [
    `  --color-primary: ${theme.primary};`,
    `  --color-warning: ${theme.primary};`,
    `  --color-secondary: ${theme.secondary};`,
    `  --color-accent: ${theme.accent};`,
    `  --color-base-100: ${theme.base100};`,
    `  --color-base-200: ${theme.base200};`,
    `  --color-base-300: ${theme.base300};`,
    `  --color-base-content: ${theme.baseContent};`,
  ];

  if (theme.primary.toLowerCase() !== DEFAULT_BRAND_CONFIG.theme.primary) {
    vars.push(
      `  --color-amber-200: color-mix(in oklch, ${theme.primary} 45%, white);`,
      `  --color-amber-300: color-mix(in oklch, ${theme.primary} 70%, white);`,
      `  --color-amber-400: color-mix(in oklch, ${theme.primary} 88%, white);`,
      `  --color-amber-500: ${theme.primary};`,
      `  --color-amber-600: ${theme.secondary};`,
      `  --color-amber-700: color-mix(in oklch, ${theme.secondary} 78%, black);`,
      `  --color-amber-800: color-mix(in oklch, ${theme.secondary} 58%, black);`,
      `  --color-amber-950: color-mix(in oklch, ${theme.secondary} 25%, black);`,
    );
  }

  return `[data-theme='egelbier'],\n:root {\n${vars.join('\n')}\n}`;
}

export function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function transformBrandIndexHtml(
  html: string,
  brand: BrandConfig,
  localizedDescriptionTemplate: string,
  preloadTags = '',
): string {
  const name = escapeHtmlAttr(brand.name);
  const tagline = escapeHtmlAttr(brand.tagline);
  const title = `${name} | ${tagline}`;
  const ogLocale = brand.locale === 'en' ? 'en_US' : 'nl_NL';
  const rawMetaDesc = brand.bannerSubtitle
    ? brand.bannerSubtitle.toLowerCase().includes(brand.shortName.toLowerCase())
      ? brand.bannerSubtitle
      : `${brand.name} — ${brand.bannerSubtitle}`
    : localizedDescriptionTemplate.replace(/\{brand\}/g, brand.name);
  const metaDesc = escapeHtmlAttr(rawMetaDesc);

  return html
    .replace(/<html lang="[^"]*"/, () => `<html lang="${brand.locale}"`)
    .replace(
      /<meta property="og:locale" content="[^"]*" \/>/,
      () => `<meta property="og:locale" content="${ogLocale}" />`,
    )
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
    .replace(
      /<meta name="theme-color" content="[^"]*" \/>/,
      () => `<meta name="theme-color" content="${brand.theme.base200}" />`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      () => `<meta name="description" content="${metaDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      () => `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      () => `<meta property="og:description" content="${metaDesc}" />`,
    )
    .replace('</head>', () => (preloadTags ? `${preloadTags}\n  </head>` : '</head>'));
}

declare const __BRAND_CONFIG__: BrandConfig | undefined;

export const brandConfig: BrandConfig =
  typeof __BRAND_CONFIG__ !== 'undefined' ? __BRAND_CONFIG__ : DEFAULT_BRAND_CONFIG;

export function getBrandSlug(shortName = brandConfig.shortName): string {
  return (
    shortName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'bier-advent'
  );
}
