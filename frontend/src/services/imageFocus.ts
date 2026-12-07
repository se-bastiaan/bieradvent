import type { CSSProperties } from 'vue';
import type { BeerImageFocus } from '@/types';

export const DEFAULT_IMAGE_FOCUS: BeerImageFocus = {
  x: 50,
  y: 62,
  zoom: 1,
};

export const MIN_IMAGE_ZOOM = 1;
export const MAX_IMAGE_ZOOM = 2.5;
const MAX_AUTO_ZOOM = 1.45;
const ANALYSIS_MAX_DIM = 160;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function normalizeImageFocus(focus?: BeerImageFocus | null): BeerImageFocus | null {
  if (!focus || typeof focus !== 'object') {
    return null;
  }
  const { x, y, zoom } = focus;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(zoom)) {
    return null;
  }
  return {
    x: roundTo(clamp(x, 0, 100), 1),
    y: roundTo(clamp(y, 0, 100), 1),
    zoom: roundTo(clamp(zoom, MIN_IMAGE_ZOOM, MAX_IMAGE_ZOOM), 2),
  };
}

export function getBeerImageStyle(
  focus?: BeerImageFocus | null,
  options?: { allowZoom?: boolean },
): CSSProperties {
  const normalized = normalizeImageFocus(focus);
  if (!normalized) {
    return {};
  }

  const pos = `${normalized.x}% ${normalized.y}%`;
  const style: CSSProperties = {
    objectPosition: pos,
  };

  if (options?.allowZoom !== false && normalized.zoom > MIN_IMAGE_ZOOM) {
    style.transformOrigin = pos;
    style.transform = `scale(${normalized.zoom})`;
  }

  return style;
}

function weightedPercentile(values: number[], weights: number[], percentile: number): number {
  if (values.length === 0) return 0;
  const pairs = values.map((v, idx) => ({ v, w: weights[idx] }));
  pairs.sort((a, b) => a.v - b.v);

  let totalWeight = 0;
  for (const p of pairs) totalWeight += p.w;
  if (totalWeight <= 0) return pairs[Math.floor(pairs.length * percentile)].v;

  const target = totalWeight * percentile;
  let acc = 0;
  for (const p of pairs) {
    acc += p.w;
    if (acc >= target) return p.v;
  }
  return pairs[pairs.length - 1].v;
}

/**
 * Pure pixel-level foreground saliency detector tuned for beer bottle/glass photography.
 * Combines border-background contrast, Sobel edge energy (labels/logos), color saturation,
 * and a gentle lower-center foreground prior to avoid upper scenic/sky distractions.
 */
export function detectFocusFromPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): BeerImageFocus {
  if (width < 4 || height < 4 || data.length < width * height * 4) {
    return { ...DEFAULT_IMAGE_FOCUS };
  }

  const totalPixels = width * height;
  const gray = new Float32Array(totalPixels);
  const sat = new Float32Array(totalPixels);

  // 1. Estimate background RGB from upper border & outer side margins
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgCount = 0;

  const topBand = Math.max(1, Math.floor(height * 0.14));
  const sideBand = Math.max(1, Math.floor(width * 0.08));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const offset = idx * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];

      gray[idx] = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      sat[idx] = maxC > 0 ? (maxC - minC) / maxC : 0;

      if (y < topBand || x < sideBand || x >= width - sideBand) {
        bgR += r;
        bgG += g;
        bgB += b;
        bgCount++;
      }
    }
  }

  if (bgCount > 0) {
    bgR /= bgCount;
    bgG /= bgCount;
    bgB /= bgCount;
  }

  // 2. Compute per-pixel raw foreground score & spatially-prioritized saliency map
  const rawScore = new Float32Array(totalPixels);
  const saliency = new Float32Array(totalPixels);
  let sumSal = 0;
  let sumRaw = 0;

  for (let y = 1; y < height - 1; y++) {
    const ny = y / height;
    const dy = (ny - 0.62) / 0.32;

    // Softly suppress upper scenery/sky & bottom table edge
    let verticalMask = 1;
    if (ny < 0.2) {
      verticalMask = 0.35 + (ny / 0.2) * 0.65;
    } else if (ny > 0.93) {
      verticalMask = 0.4;
    }

    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const offset = idx * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];

      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const bgDist = Math.sqrt(dr * dr + dg * dg + db * db) / 441.673;

      // Sobel gradient magnitude
      const gx =
        -gray[idx - width - 1] +
        gray[idx - width + 1] -
        2 * gray[idx - 1] +
        2 * gray[idx + 1] -
        gray[idx + width - 1] +
        gray[idx + width + 1];
      const gy =
        -gray[idx - width - 1] -
        2 * gray[idx - width] -
        gray[idx - width + 1] +
        gray[idx + width - 1] +
        2 * gray[idx + width] +
        gray[idx + width + 1];
      const edge = Math.min(Math.sqrt(gx * gx + gy * gy) / 600, 1);

      const nx = x / width;
      const dx = (nx - 0.5) / 0.34;
      const spatialPrior = Math.exp(-0.5 * (dx * dx + dy * dy)) * verticalMask;

      const raw = 0.45 * bgDist + 0.35 * edge + 0.2 * sat[idx];
      const score = raw * (0.2 + 0.8 * spatialPrior);
      rawScore[idx] = raw;
      saliency[idx] = score;
      sumRaw += raw;
      sumSal += score;
    }
  }

  const mean = sumSal / totalPixels;
  const rawMean = sumRaw / totalPixels;
  let varianceSum = 0;
  let rawVarianceSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    const diff = saliency[i] - mean;
    varianceSum += diff * diff;
    const rawDiff = rawScore[i] - rawMean;
    rawVarianceSum += rawDiff * rawDiff;
  }
  const stdDev = Math.sqrt(varianceSum / totalPixels);
  const rawStdDev = Math.sqrt(rawVarianceSum / totalPixels);

  if (stdDev < 0.005) {
    return { ...DEFAULT_IMAGE_FOCUS };
  }

  // 3. Extract salient foreground centroid (using spatial prior) and raw coverage span
  const threshold = mean + 0.75 * stdDev;
  const rawThreshold = rawMean + 0.5 * rawStdDev;
  let weightSum = 0;
  let weightedX = 0;
  let weightedY = 0;
  const xs: number[] = [];
  const ys: number[] = [];
  const ws: number[] = [];

  for (let y = 1; y < height - 1; y++) {
    const inForegroundBand = y / height >= 0.15;
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const s = saliency[idx];
      if (s >= threshold) {
        const w = s - mean;
        weightSum += w;
        weightedX += x * w;
        weightedY += y * w;
      }
      if (inForegroundBand && rawScore[idx] >= rawThreshold) {
        xs.push(x);
        ys.push(y);
        ws.push(rawScore[idx] - rawMean);
      }
    }
  }

  if (weightSum <= 0 || xs.length < 4) {
    return { ...DEFAULT_IMAGE_FOCUS };
  }

  const focusX = clamp((weightedX / weightSum / width) * 100, 10, 90);
  const focusY = clamp((weightedY / weightSum / height) * 100, 10, 90);

  // Robust 10th-90th percentile bounding box of un-tapered foreground pixels
  const xSpan = (weightedPercentile(xs, ws, 0.9) - weightedPercentile(xs, ws, 0.1)) / width;
  const ySpan = (weightedPercentile(ys, ws, 0.9) - weightedPercentile(ys, ws, 0.1)) / height;
  const coverage = Math.max(xSpan, ySpan);

  let suggestedZoom = 1;
  if (coverage > 0 && coverage < 0.55) {
    suggestedZoom = clamp(0.68 / Math.max(coverage, 0.35), 1, MAX_AUTO_ZOOM);
  }
  // Snap zoom to nearest 0.05
  const snappedZoom = roundTo(Math.round(suggestedZoom * 20) / 20, 2);

  return {
    x: roundTo(focusX, 1),
    y: roundTo(focusY, 1),
    zoom: snappedZoom,
  };
}

/**
 * Loads an image File or URL onto a downscaled offscreen canvas and detects its beer focal point.
 * Falls back gracefully to DEFAULT_IMAGE_FOCUS if decoding or CORS canvas read fails.
 */
export async function detectImageFocus(source: File | string): Promise<BeerImageFocus> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { ...DEFAULT_IMAGE_FOCUS };
  }

  let objectUrl: string | null = null;
  try {
    const src =
      source instanceof File ? ((objectUrl = URL.createObjectURL(source)), objectUrl) : source;

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      if (!(source instanceof File)) {
        el.crossOrigin = 'anonymous';
      }
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image for focus detection'));
      el.src = src;
    });

    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;
    if (!naturalW || !naturalH) {
      return { ...DEFAULT_IMAGE_FOCUS };
    }

    const scale = Math.min(1, ANALYSIS_MAX_DIM / Math.max(naturalW, naturalH));
    const targetW = Math.max(4, Math.round(naturalW * scale));
    const targetH = Math.max(4, Math.round(naturalH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return { ...DEFAULT_IMAGE_FOCUS };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const imageData = ctx.getImageData(0, 0, targetW, targetH);
    return detectFocusFromPixels(imageData.data, targetW, targetH);
  } catch {
    return { ...DEFAULT_IMAGE_FOCUS };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
