import { describe, it, expect } from 'vitest';
import {
  ebcToSrm,
  calcRed,
  calcGreen,
  calcBlue,
  desaturate,
  rgbToHex,
  convertEbcToHex,
} from '@/services/ebcColor';

describe('ebcColor service', () => {
  describe('ebcToSrm', () => {
    it('converts EBC to SRM with factor 0.508', () => {
      expect(ebcToSrm(0)).toBe(0);
      expect(ebcToSrm(10)).toBeCloseTo(5.08, 2);
      expect(ebcToSrm(20)).toBeCloseTo(10.16, 2);
    });
  });

  describe('RGB calculation and clamping', () => {
    it('clamps RGB values between 0 and 255', () => {
      expect(calcRed(-10)).toBe(255);
      expect(calcRed(100)).toBe(0);

      expect(calcGreen(0)).toBeLessThanOrEqual(255);
      expect(calcGreen(0)).toBeGreaterThanOrEqual(0);

      expect(calcBlue(0)).toBeLessThanOrEqual(255);
      expect(calcBlue(0)).toBeGreaterThanOrEqual(0);
    });
  });

  describe('desaturate', () => {
    it('maintains original RGB when saturation is 1', () => {
      const rgb = { r: 200, g: 150, b: 50 };
      const result = desaturate(rgb, 1);
      expect(result.r).toBe(200);
      expect(result.g).toBe(150);
      expect(result.b).toBe(50);
    });

    it('returns monochrome gray when saturation is 0', () => {
      const rgb = { r: 200, g: 150, b: 50 };
      const result = desaturate(rgb, 0);
      expect(result.r).toBe(result.g);
      expect(result.g).toBe(result.b);
    });
  });

  describe('rgbToHex', () => {
    it('formats RGB to lowercase hex string with 6 hex digits', () => {
      expect(rgbToHex({ r: 255, g: 0, b: 128 })).toBe('#ff0080');
      expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
      expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#ffffff');
    });
  });

  describe('convertEbcToHex', () => {
    it('produces valid hex colors for light, amber, and dark beers', () => {
      const lightBeer = convertEbcToHex(6); // Pale lager / blond
      const amberBeer = convertEbcToHex(24); // Amber / Dubbel
      const darkBeer = convertEbcToHex(60); // Stout / Porter

      const hexRegex = /^#[0-9a-f]{6}$/i;
      expect(lightBeer).toMatch(hexRegex);
      expect(amberBeer).toMatch(hexRegex);
      expect(darkBeer).toMatch(hexRegex);

      // Verify they differ across beer styles
      expect(lightBeer).not.toBe(amberBeer);
      expect(amberBeer).not.toBe(darkBeer);
    });

    it('distinguishes 80 EBC from 120 EBC and clamps values beyond 120', () => {
      const darkBrownHex = convertEbcToHex(80);
      const blackHex = convertEbcToHex(120);
      const overMaxHex = convertEbcToHex(150);
      expect(blackHex).not.toBe(darkBrownHex);
      expect(overMaxHex).toBe(blackHex);
    });
  });
});
