/// <reference path="../pb_data/types.d.ts" />

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const BRAND_ID_RE = /^[a-zA-Z0-9_-]+$/;
const SUPPORTED_LOCALES = ["nl", "en"];
const DEFAULT_TIMEZONE = "Europe/Amsterdam";
const IANA_TIMEZONE_RE = /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+)*$/;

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

function pickTimezone(val) {
  if (typeof val !== "string") return DEFAULT_TIMEZONE;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === "local" || !IANA_TIMEZONE_RE.test(trimmed)) {
    return DEFAULT_TIMEZONE;
  }
  if (typeof Timezone === "function") {
    try {
      // PocketBase's Timezone silently falls back to UTC on invalid names instead of throwing
      const zone = new Timezone(trimmed);
      if (!zone || typeof zone.string !== "function" || zone.string() !== trimmed) {
        return DEFAULT_TIMEZONE;
      }
    } catch (_) {
      return DEFAULT_TIMEZONE;
    }
  }
  return trimmed;
}

function getBrandConfig() {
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
  const timezone = pickTimezone(customJson.timezone || defaultJson.timezone);

  return {
    name,
    shortName,
    tagline,
    locale,
    timezone,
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
}

module.exports = {
  getBrandConfig,
};
