/// <reference path="../pb_data/types.d.ts" />

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const BRAND_ID_RE = /^[a-zA-Z0-9_-]+$/;
const SUPPORTED_LOCALES = ["nl", "en"];
const DEFAULT_TIMEZONE = "Europe/Amsterdam";
const IANA_TIMEZONE_RE = /^[A-Z][A-Za-z0-9_+-]*(?:\/[A-Z][A-Za-z0-9_+-]*)*$/;

let cachedConfig = null;
let cachedZone = null;

function readBrandId() {
  try {
    const raw =
      typeof $os !== "undefined" && $os.getenv ? String($os.getenv("BRAND") || "").trim() : "";
    return BRAND_ID_RE.test(raw) ? raw : "default";
  } catch (_) {
    return "default";
  }
}

function loadBrandJson(brandId) {
  const candidates = [
    `${__hooks}/../brand-assets/${brandId}/brand.json`,
    `${__hooks}/../../brand-assets/${brandId}/brand.json`,
  ];
  for (let i = 0; i < candidates.length; i++) {
    try {
      const data = require(candidates[i]);
      if (data && typeof data === "object") {
        return data;
      }
    } catch (_) {
      // Try next candidate path
    }
  }
  return {};
}

function pickString(val, fallback) {
  return typeof val === "string" && val.trim().length > 0 ? val.trim() : fallback;
}

function pickHexColor(val, fallback) {
  return typeof val === "string" && HEX_COLOR_RE.test(val.trim()) ? val.trim() : fallback;
}

function pickLocale(val) {
  if (typeof val !== "string") return "nl";
  const normalized = val.trim().toLowerCase().split(/[-_]/)[0];
  return SUPPORTED_LOCALES.indexOf(normalized) !== -1 ? normalized : "nl";
}

function resolveTimezone(val) {
  const fallbackZone = () =>
    typeof Timezone === "function" ? new Timezone(DEFAULT_TIMEZONE) : null;
  if (typeof val !== "string") return { name: DEFAULT_TIMEZONE, zone: fallbackZone() };
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === "local" || !IANA_TIMEZONE_RE.test(trimmed)) {
    return { name: DEFAULT_TIMEZONE, zone: fallbackZone() };
  }
  if (typeof Timezone === "function") {
    try {
      // PocketBase's Timezone silently falls back to UTC on invalid names instead of throwing
      const zone = new Timezone(trimmed);
      if (!zone || typeof zone.string !== "function" || zone.string() !== trimmed) {
        return { name: DEFAULT_TIMEZONE, zone: fallbackZone() };
      }
      return { name: trimmed, zone };
    } catch (_) {
      return { name: DEFAULT_TIMEZONE, zone: fallbackZone() };
    }
  }
  return { name: trimmed, zone: null };
}

function getBrandConfig() {
  if (cachedConfig) return cachedConfig;

  const { getEmailMessages } = require(`${__hooks}/email_i18n.js`);
  const brandId = readBrandId();
  const defaultJson = loadBrandJson("default");
  const customJson = brandId !== "default" ? loadBrandJson(brandId) : {};
  const mergedTheme = Object.assign({}, defaultJson.theme || {}, customJson.theme || {});

  const shortName = pickString(customJson.name || defaultJson.name, "Speciaalbier");
  const name = shortName.toLowerCase().includes("advent") ? shortName : `${shortName} Adventbox`;
  const locale = pickLocale(customJson.locale || defaultJson.locale);
  const defaultLocale = pickLocale(defaultJson.locale);
  const fallbackTagline = getEmailMessages(locale).defaultTagline;
  const tagline = pickString(
    customJson.tagline || (locale === defaultLocale ? defaultJson.tagline : ""),
    fallbackTagline,
  );
  const resolvedTz = resolveTimezone(customJson.timezone || defaultJson.timezone);
  cachedZone = resolvedTz.zone;

  cachedConfig = {
    name,
    shortName,
    tagline,
    locale,
    timezone: resolvedTz.name,
    theme: {
      primary: pickHexColor(mergedTheme.primary, "#f59e0b"),
      secondary: pickHexColor(mergedTheme.secondary, "#d97706"),
      accent: pickHexColor(mergedTheme.accent, "#10b981"),
      base100: pickHexColor(mergedTheme.base100, "#1a1511"),
      base200: pickHexColor(mergedTheme.base200, "#130f0c"),
      base300: pickHexColor(mergedTheme.base300, "#0a0806"),
      baseContent: pickHexColor(mergedTheme.baseContent, "#fdfbf7"),
    },
  };
  return cachedConfig;
}

function getBrandTimezone() {
  if (cachedZone) return cachedZone;
  const cfg = getBrandConfig();
  if (!cachedZone && typeof Timezone === "function") {
    cachedZone = new Timezone(cfg.timezone);
  }
  return cachedZone;
}

module.exports = {
  getBrandConfig,
  getBrandTimezone,
};
