/// <reference path="../pb_data/types.d.ts" />

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function readEnv(key, fallback) {
  try {
    const val = typeof $os !== "undefined" && $os.getenv ? String($os.getenv(key) || "").trim() : "";
    return val || fallback;
  } catch (_) {
    return fallback;
  }
}

function readHexColor(key, fallback) {
  const val = readEnv(key, "");
  return HEX_COLOR_RE.test(val) ? val : fallback;
}

function getBrandConfig() {
  const name = readEnv("BRAND_NAME", "Bier Adventbox");
  const shortName = readEnv("BRAND_SHORT_NAME", name);
  const badge = readEnv("BRAND_BADGE", "ADVENTBOX");
  const tagline = readEnv("BRAND_TAGLINE", "24 Dagen Handgekozen Biergenot");

  return {
    name,
    shortName,
    badge,
    tagline,
    theme: {
      primary: readHexColor("THEME_PRIMARY", "#f59e0b"),
      secondary: readHexColor("THEME_SECONDARY", "#d97706"),
      accent: readHexColor("THEME_ACCENT", "#10b981"),
      base100: readHexColor("THEME_BASE_100", "#1a1511"),
      base200: readHexColor("THEME_BASE_200", "#130f0c"),
      base300: readHexColor("THEME_BASE_300", "#0a0806"),
      baseContent: readHexColor("THEME_BASE_CONTENT", "#fdfbf7"),
    },
  };
}

module.exports = {
  getBrandConfig,
};
