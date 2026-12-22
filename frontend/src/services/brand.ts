export interface BrandTheme {
  primary: string;
  secondary: string;
  accent: string;
  base100: string;
  base200: string;
  base300: string;
  baseContent: string;
}

export interface BrandAssetsConfig {
  /** Single-logo fallback (e.g. '/logo.svg' or '/logo.png') when a custom overlay provides a logo without all 6 mascot poses. */
  fallbackLogoUrl?: string;
  /** Pose names explicitly provided in the overlay's mascot/ directory (e.g. ['standing', 'toast']). */
  customMascotPoses: string[];
}

export interface BrandConfig {
  name: string;
  shortName: string;
  tagline: string;
  theme: BrandTheme;
  assets: BrandAssetsConfig;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  name: 'Bier Adventbox',
  shortName: 'Bier',
  tagline: '24 Dagen Handgekozen Biergenot',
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

export function resolveBrandConfig(
  env: Record<string, string | undefined>,
  assets: BrandAssetsConfig = DEFAULT_BRAND_CONFIG.assets,
): BrandConfig {
  const shortName = pickString(env.BRAND_NAME, DEFAULT_BRAND_CONFIG.shortName);
  const name = shortName.toLowerCase().includes('advent') ? shortName : `${shortName} Adventbox`;
  return {
    name,
    shortName,
    tagline: pickString(env.BRAND_TAGLINE, DEFAULT_BRAND_CONFIG.tagline),
    theme: {
      primary: pickHex(env.THEME_PRIMARY, DEFAULT_BRAND_CONFIG.theme.primary),
      secondary: pickHex(env.THEME_SECONDARY, DEFAULT_BRAND_CONFIG.theme.secondary),
      accent: pickHex(env.THEME_ACCENT, DEFAULT_BRAND_CONFIG.theme.accent),
      base100: pickHex(env.THEME_BASE_100, DEFAULT_BRAND_CONFIG.theme.base100),
      base200: pickHex(env.THEME_BASE_200, DEFAULT_BRAND_CONFIG.theme.base200),
      base300: pickHex(env.THEME_BASE_300, DEFAULT_BRAND_CONFIG.theme.base300),
      baseContent: pickHex(env.THEME_BASE_CONTENT, DEFAULT_BRAND_CONFIG.theme.baseContent),
    },
    assets,
  };
}

/**
 * Resolves the asset URL for a mascot pose:
 * 1. If the custom overlay explicitly provides mascot/<pose>.svg, use '/mascot/<pose>.svg'.
 * 2. Else if the custom overlay provides a single fallback logo (logo.svg / logo.png), use it.
 * 3. Otherwise fall back to the built-in default '/mascot/<pose>.svg'.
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
 * When THEME_PRIMARY differs from the default amber, derives Tailwind v4 --color-amber-* shades too.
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
