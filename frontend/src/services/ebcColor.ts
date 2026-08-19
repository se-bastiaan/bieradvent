export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface EbcOptions {
  /** Desaturation factor between 0 (grayscale) and 1 (full color). Default is 1. */
  saturation?: number;
}

/**
 * Clamps a number between a specified minimum and maximum value.
 */
const clamp = (val: number, min: number, max: number): number => Math.max(min, Math.min(max, val));

/**
 * Converts European Brewery Convention (EBC) beer units to Standard Reference Method (SRM).
 */
export function ebcToSrm(ebc: number): number {
  return ebc * 0.508;
}

/**
 * Calculates the Red component (0–255) for a given SRM value.
 */
export function calcRed(srm: number): number {
  const result = Math.round(280 - srm * 5.65);
  return clamp(result, 0, 255);
}

/**
 * Calculates the Green component (0–255) for a given SRM value.
 */
export function calcGreen(srm: number): number {
  const result = Math.round(0.188349 * Math.pow(srm, 2) - 13.2676 * srm + 239.51);
  return clamp(result, 0, 255);
}

/**
 * Calculates the Blue component (0–255) for a given SRM value.
 */
export function calcBlue(srm: number): number {
  const result = Math.round(
    0.000933566 * Math.pow(srm, 4) -
      0.0894788 * Math.pow(srm, 3) +
      3.00611 * Math.pow(srm, 2) -
      40.8883 * srm +
      183.409,
  );
  return clamp(result, 0, 255);
}

/**
 * Desaturates an RGB color payload based on a factor from 0 to 1.
 */
export function desaturate(rgb: RGB, saturation: number = 1): RGB {
  const sat = clamp(saturation, 0, 1);
  const gray = (rgb.r * 0.3086 + rgb.g * 0.6094 + rgb.b * 0.082) * (1 - sat);

  return {
    r: Math.round(rgb.r * sat + gray),
    g: Math.round(rgb.g * sat + gray),
    b: Math.round(rgb.b * sat + gray),
  };
}

/**
 * Converts an RGB object to a hex color string (e.g., `#ffaa00`).
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => clamp(n, 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

/**
 * Converts an EBC beer color value to its Hexadecimal color code representation.
 *
 * @param ebc - European Brewery Convention value (clamped between 0 and 80).
 * @param options - Optional configuration object (e.g., saturation).
 * @returns A hex color string starting with `#`.
 */
export function convertEbcToHex(ebc: number, options: EbcOptions = {}): string {
  const { saturation = 1 } = options;
  const clampedEbc = clamp(ebc, 0, 80);
  const srm = ebcToSrm(clampedEbc);

  const rawRgb: RGB = {
    r: calcRed(srm),
    g: calcGreen(srm),
    b: calcBlue(srm),
  };

  const desaturatedRgb = desaturate(rawRgb, saturation);
  return rgbToHex(desaturatedRgb);
}
