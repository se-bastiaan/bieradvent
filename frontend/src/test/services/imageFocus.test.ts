import { describe, it, expect } from 'vitest';
import {
  DEFAULT_IMAGE_FOCUS,
  detectFocusFromPixels,
  getBeerImageStyle,
  normalizeImageFocus,
} from '@/services/imageFocus';

function createSolidBuffer(width: number, height: number, r: number, g: number, b: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    data[o] = r;
    data[o + 1] = g;
    data[o + 2] = b;
    data[o + 3] = 255;
  }
  return data;
}

function drawRect(
  data: Uint8ClampedArray,
  width: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number,
  g: number,
  b: number,
) {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const o = (y * width + x) * 4;
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = b;
      data[o + 3] = 255;
    }
  }
}

describe('imageFocus service', () => {
  describe('normalizeImageFocus', () => {
    it('returns null for null/undefined/invalid values', () => {
      expect(normalizeImageFocus(null)).toBeNull();
      expect(normalizeImageFocus(undefined)).toBeNull();
      expect(normalizeImageFocus({ x: Number.NaN, y: 50, zoom: 1 })).toBeNull();
    });

    it('clamps x, y to 0..100 and zoom to 1..2.5', () => {
      expect(normalizeImageFocus({ x: -10, y: 145, zoom: 0.5 })).toEqual({
        x: 0,
        y: 100,
        zoom: 1,
      });
      expect(normalizeImageFocus({ x: 48.44, y: 64.16, zoom: 4.2 })).toEqual({
        x: 48.4,
        y: 64.2,
        zoom: 2.5,
      });
    });
  });

  describe('getBeerImageStyle', () => {
    it('returns empty style when focus is null so existing CSS defaults remain untouched', () => {
      expect(getBeerImageStyle(null)).toEqual({});
      expect(getBeerImageStyle(undefined)).toEqual({});
    });

    it('returns objectPosition and zoom transform when zoom > 1', () => {
      expect(getBeerImageStyle({ x: 48, y: 64, zoom: 1.4 })).toEqual({
        objectPosition: '48% 64%',
        transformOrigin: '48% 64%',
        transform: 'scale(1.4)',
      });
    });

    it('omits transform when zoom is 1 or allowZoom is false', () => {
      expect(getBeerImageStyle({ x: 48, y: 64, zoom: 1 })).toEqual({
        objectPosition: '48% 64%',
      });
      expect(getBeerImageStyle({ x: 48, y: 64, zoom: 1.6 }, { allowZoom: false })).toEqual({
        objectPosition: '48% 64%',
      });
    });
  });

  describe('detectFocusFromPixels', () => {
    it('returns DEFAULT_IMAGE_FOCUS for flat/uniform images', () => {
      const data = createSolidBuffer(40, 40, 30, 30, 30);
      expect(detectFocusFromPixels(data, 40, 40)).toEqual(DEFAULT_IMAGE_FOCUS);
    });

    it('locates a distinct lower-center bottle object and suggests conservative zoom', () => {
      const width = 100;
      const height = 100;
      const data = createSolidBuffer(width, height, 30, 45, 70);
      // Draw a bright amber bottle/label block around x: 42..58, y: 50..82
      drawRect(data, width, 42, 50, 58, 82, 235, 175, 45);

      const focus = detectFocusFromPixels(data, width, height);
      expect(focus.x).toBeGreaterThan(42);
      expect(focus.x).toBeLessThan(58);
      expect(focus.y).toBeGreaterThan(55);
      expect(focus.y).toBeLessThan(78);
      expect(focus.zoom).toBeGreaterThan(1);
      expect(focus.zoom).toBeLessThanOrEqual(1.45);
    });

    it('keeps zoom at 1 when subject already fills most of the frame', () => {
      const width = 100;
      const height = 100;
      const data = createSolidBuffer(width, height, 20, 20, 20);
      // Large bright subject covering x: 15..85, y: 20..90
      drawRect(data, width, 15, 20, 85, 90, 240, 180, 50);

      const focus = detectFocusFromPixels(data, width, height);
      expect(focus.zoom).toBe(1);
    });
  });
});
