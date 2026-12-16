import { describe, it, expect } from 'vitest';
import { convertEbcToHex } from '@/services/ebcColor';

describe('ebcColor service', () => {
  describe('convertEbcToHex', () => {
    it('produces valid hex colors for light, amber, and dark beers', () => {
      const lightBeer = convertEbcToHex(6);
      const amberBeer = convertEbcToHex(24);
      const darkBeer = convertEbcToHex(60);

      const hexRegex = /^#[0-9a-f]{6}$/i;
      expect(lightBeer).toMatch(hexRegex);
      expect(amberBeer).toMatch(hexRegex);
      expect(darkBeer).toMatch(hexRegex);

      expect(lightBeer).not.toBe(amberBeer);
      expect(amberBeer).not.toBe(darkBeer);
    });

    it('distinguishes 80 EBC from 120 EBC and clamps values beyond 0–120', () => {
      const underMinHex = convertEbcToHex(-10);
      const minHex = convertEbcToHex(0);
      const darkBrownHex = convertEbcToHex(80);
      const blackHex = convertEbcToHex(120);
      const overMaxHex = convertEbcToHex(150);

      expect(underMinHex).toBe(minHex);
      expect(blackHex).not.toBe(darkBrownHex);
      expect(overMaxHex).toBe(blackHex);
    });
  });
});
