const clamp = (val: number, min: number, max: number): number => Math.max(min, Math.min(max, val));

const ebcToSrm = (ebc: number): number => ebc * 0.508;
const calcRed = (srm: number): number => clamp(Math.round(280 - srm * 5.65), 0, 255);
const calcGreen = (srm: number): number =>
  clamp(Math.round(0.188349 * srm ** 2 - 13.2676 * srm + 239.51), 0, 255);
const calcBlue = (srm: number): number =>
  clamp(
    Math.round(
      0.000933566 * srm ** 4 - 0.0894788 * srm ** 3 + 3.00611 * srm ** 2 - 40.8883 * srm + 183.409,
    ),
    0,
    255,
  );

const toHex = (n: number): string => clamp(n, 0, 255).toString(16).padStart(2, '0');

/**
 * Converts an EBC beer color value (clamped 0–120) to its Hexadecimal color code.
 * Uses the standard SRM polynomial approximation for 0–80 EBC, then smoothly
 * darkens from 80 EBC (zeer donkerbruin) to 120 EBC (zwart) without overshoot.
 */
export function convertEbcToHex(ebc: number): string {
  const clampedEbc = clamp(ebc, 0, 120);

  if (clampedEbc <= 80) {
    const srm = ebcToSrm(clampedEbc);
    return `#${toHex(calcRed(srm))}${toHex(calcGreen(srm))}${toHex(calcBlue(srm))}`;
  }

  const srm80 = ebcToSrm(80);
  const r80 = calcRed(srm80);
  const g80 = calcGreen(srm80);
  const b80 = calcBlue(srm80);
  const t = (clampedEbc - 80) / 40;
  const r = Math.round(r80 + (6 - r80) * t);
  const g = Math.round(g80 + (3 - g80) * t);
  const b = Math.round(b80 + (2 - b80) * t);
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
