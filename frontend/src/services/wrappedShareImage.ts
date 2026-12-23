import type { WrappedStats } from '@/types';
import { formatScore } from './wrapped';
import { getBeerImageUrl } from './pocketbase';
import { brandConfig, resolveMascotAssetUrl } from './brand';
import { t } from '@/i18n';

export interface WrappedShareImageOptions {
  stats: WrappedStats;
  verdictText: string;
}

interface PosterFonts {
  sans: string;
  display: string;
}

interface PosterPalette {
  primary: string;
  secondary: string;
  accent: string;
  base100: string;
  base200: string;
  base300: string;
  baseContent: string;
}

interface PosterHighlight {
  kicker: string;
  title: string;
  sub: string;
  accent: string;
  swatchHex?: string;
}

const WIDTH = 1080;
const HEIGHT = 1350;
const PAD_X = 76;
const INNER_W = WIDTH - PAD_X * 2;
const GAP = 20;
const FALLBACK_SANS = "'Outfit Variable', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
const FALLBACK_DISPLAY = "'Fraunces Variable', Georgia, 'Times New Roman', serif";

function hexToRgba(hex: string, alpha: number): string {
  const match = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!match) {
    return `rgba(245, 158, 11, ${alpha})`;
  }
  const intVal = parseInt(match[1], 16);
  const r = (intVal >> 16) & 255;
  const g = (intVal >> 8) & 255;
  const b = intVal & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolvePosterPalette(): PosterPalette {
  return { ...brandConfig.theme };
}

function resolveThemeFonts(): PosterFonts {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') {
    return { sans: FALLBACK_SANS, display: FALLBACK_DISPLAY };
  }
  const styles = getComputedStyle(document.documentElement);
  return {
    sans: styles.getPropertyValue('--font-sans').trim() || FALLBACK_SANS,
    display: styles.getPropertyValue('--font-display').trim() || FALLBACK_DISPLAY,
  };
}

function loadImage(src: string, timeoutMs = 4000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') {
      resolve(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    let settled = false;

    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img.naturalWidth > 0 && img.naturalHeight > 0 ? img : null);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Picks the largest font size between minSize and maxSize that fits `text` within `maxWidth` on one line.
 */
function fitSingleLineFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  maxSize: number,
  minSize: number,
  maxWidth: number,
  fontFamily: string,
): number {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return size;
    }
    size -= 1;
  }
  ctx.font = `${weight} ${minSize}px ${fontFamily}`;
  return minSize;
}

/**
 * Word-wraps `text` into at most `maxLines` lines, shrinking font size between `maxSize` and `minSize`
 * until the entire text fits without needing ellipsis.
 */
function layoutWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  maxSize: number,
  minSize: number,
  maxWidth: number,
  maxLines: number,
  fontFamily: string,
): { fontSize: number; lines: string[] } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { fontSize: maxSize, lines: [''] };

  const buildLines = (size: number, strict: boolean): string[] | null => {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth || (!strict && !current)) {
        current = candidate;
      } else if (!strict && lines.length + 1 >= maxLines) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (strict && lines.length >= maxLines) return null;
      }
    }
    if (current) lines.push(current);
    if (strict) {
      if (lines.length > maxLines) return null;
      if (lines.some((line) => ctx.measureText(line).width > maxWidth)) return null;
    }
    return lines;
  };

  for (let size = maxSize; size >= minSize; size -= 1) {
    const fitted = buildLines(size, true);
    if (fitted) {
      return { fontSize: size, lines: fitted };
    }
  }

  return { fontSize: minSize, lines: buildLines(minSize, false) ?? [''] };
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  if (img.naturalWidth <= 0 || img.naturalHeight <= 0) return;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / h;
  let drawW: number;
  let drawH: number;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) * 0.45;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

function selectPosterHighlights(stats: WrappedStats, palette: PosterPalette): PosterHighlight[] {
  const highlights: PosterHighlight[] = [];
  if (stats.soulColour) {
    highlights.push({
      kicker: t('wrapped.poster.kickerSoulColour'),
      title: stats.soulColour.colourName,
      sub: `${stats.soulColour.ebc} EBC · ${stats.soulColour.vibeLabel}`,
      accent: palette.primary,
      swatchHex: stats.soulColour.hex,
    });
  }
  if (stats.beerAge) {
    highlights.push({
      kicker: t('wrapped.poster.kickerBeerAge'),
      title: t('wrapped.summary.beerAgeValue', { age: stats.beerAge.age }),
      sub: stats.beerAge.personaTitle,
      accent: palette.primary,
    });
  }
  if (stats.tastingProfile.mostUsedTag) {
    highlights.push({
      kicker: t('wrapped.poster.kickerTastingProfile'),
      title: stats.tastingProfile.mostUsedTag.tag,
      sub: t('wrapped.poster.tastingProfileSub', {
        percent: stats.tastingProfile.mostUsedTag.percentage,
      }),
      accent: palette.secondary,
    });
  }
  if (stats.beerBuddy) {
    highlights.push({
      kicker: t('wrapped.poster.kickerBeerBuddy'),
      title: `${stats.beerBuddy.userName.split(' ')[0]} · ${stats.beerBuddy.matchPercentage}%`,
      sub: t('wrapped.poster.beerBuddySub', { count: stats.beerBuddy.sharedBeersCount }),
      accent: '#818cf8',
    });
  }
  if (stats.communityFavorite) {
    highlights.push({
      kicker: t('wrapped.poster.kickerCrowdFav'),
      title: stats.communityFavorite.beer.name,
      sub: t('wrapped.poster.crowdFavSub', {
        score: formatScore(stats.communityFavorite.averageScore),
      }),
      accent: palette.accent,
    });
  } else if (stats.earliestBeer) {
    highlights.push({
      kicker: t('wrapped.poster.kickerEarliest'),
      title: stats.earliestBeer.formattedTime,
      sub: stats.earliestBeer.beer.name,
      accent: palette.primary,
    });
  }
  return highlights.slice(0, 4);
}

function drawPosterBackground(ctx: CanvasRenderingContext2D, palette: PosterPalette) {
  const bgGrad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  bgGrad.addColorStop(0, palette.base200);
  bgGrad.addColorStop(0.5, palette.base100);
  bgGrad.addColorStop(1, palette.base300);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glowTop = ctx.createRadialGradient(
    WIDTH * 0.85,
    HEIGHT * 0.1,
    20,
    WIDTH * 0.85,
    HEIGHT * 0.1,
    480,
  );
  glowTop.addColorStop(0, hexToRgba(palette.primary, 0.3));
  glowTop.addColorStop(1, hexToRgba(palette.primary, 0));
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glowBottom = ctx.createRadialGradient(
    WIDTH * 0.16,
    HEIGHT * 0.88,
    20,
    WIDTH * 0.16,
    HEIGHT * 0.88,
    460,
  );
  glowBottom.addColorStop(0, hexToRgba(palette.secondary, 0.24));
  glowBottom.addColorStop(1, hexToRgba(palette.secondary, 0));
  ctx.fillStyle = glowBottom;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const bubbles = [
    [92, 230, 6],
    [140, 1140, 8],
    [972, 340, 7],
    [995, 920, 5],
    [890, 1210, 9],
    [210, 860, 5],
    [540, 1215, 6],
    [930, 650, 6],
  ];
  bubbles.forEach(([bx, by, br]) => {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(palette.primary, 0.18);
    ctx.fill();
  });

  drawRoundedRect(ctx, 34, 34, WIDTH - 68, HEIGHT - 68, 42);
  ctx.strokeStyle = hexToRgba(palette.primary, 0.45);
  ctx.lineWidth = 3;
  ctx.stroke();

  drawRoundedRect(ctx, 44, 44, WIDTH - 88, HEIGHT - 88, 34);
  ctx.strokeStyle = hexToRgba(palette.primary, 0.14);
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawPosterHeader(
  ctx: CanvasRenderingContext2D,
  stats: WrappedStats,
  fonts: PosterFonts,
  palette: PosterPalette,
  mascotImg: HTMLImageElement | null,
): number {
  ctx.fillStyle = palette.primary;
  ctx.font = `800 22px ${fonts.sans}`;
  ctx.fillText(t('wrapped.poster.officialRecap'), PAD_X, 128);

  ctx.fillStyle = palette.baseContent;
  ctx.font = `900 58px ${fonts.display}`;
  ctx.fillText(`${brandConfig.shortName} Wrapped ${stats.year}`, PAD_X, 194);

  ctx.fillStyle = '#d6d3d1';
  ctx.font = `600 24px ${fonts.sans}`;
  ctx.fillText(t('wrapped.poster.subtitle'), PAD_X, 234);

  const medX = WIDTH - PAD_X - 66;
  const medY = 154;
  ctx.beginPath();
  ctx.arc(medX, medY, 66, 0, Math.PI * 2);
  const medGrad = ctx.createLinearGradient(medX - 66, medY - 66, medX + 66, medY + 66);
  medGrad.addColorStop(0, hexToRgba(palette.primary, 0.35));
  medGrad.addColorStop(1, hexToRgba(palette.base100, 0.92));
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(palette.primary, 0.6);
  ctx.lineWidth = 3;
  ctx.stroke();

  if (mascotImg) {
    ctx.drawImage(mascotImg, medX - 52, medY - 52, 104, 104);
  }

  const dividerY = 260;
  ctx.strokeStyle = hexToRgba(palette.primary, 0.25);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD_X, dividerY);
  ctx.lineTo(WIDTH - PAD_X, dividerY);
  ctx.stroke();

  return dividerY;
}

function drawKpiRow(
  ctx: CanvasRenderingContext2D,
  stats: WrappedStats,
  fonts: PosterFonts,
  palette: PosterPalette,
  kpiY: number,
): number {
  const tileW = (INNER_W - GAP * 3) / 4;
  const tileH = 136;

  const kpis = [
    {
      label: t('wrapped.poster.kpiRated'),
      value: `${stats.reviewedBeers}/${stats.totalBeers}`,
      color: palette.primary,
    },
    {
      label: t('wrapped.poster.kpiAvg'),
      value: stats.hasReviews ? formatScore(stats.averageScore) : '—',
      color: palette.secondary,
    },
    { label: t('wrapped.poster.kpiOnTime'), value: `${stats.sameDayCount}`, color: palette.accent },
    {
      label: t('wrapped.poster.kpiStreak'),
      value: t('wrapped.summary.streakValue', { count: stats.longestSameDayStreak }),
      color: palette.primary,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const tx = PAD_X + idx * (tileW + GAP);
    drawRoundedRect(ctx, tx, kpiY, tileW, tileH, 24);
    ctx.fillStyle = hexToRgba(palette.base100, 0.94);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = kpi.color;
    fitSingleLineFont(ctx, kpi.value, 900, 42, 28, tileW - 20, fonts.sans);
    ctx.fillText(kpi.value, tx + tileW / 2, kpiY + 72);

    ctx.fillStyle = '#a8a29e';
    ctx.font = `800 16px ${fonts.sans}`;
    ctx.fillText(kpi.label, tx + tileW / 2, kpiY + 108);
  });
  ctx.textAlign = 'left';

  return kpiY + tileH + 26;
}

function drawPodiumCard(
  ctx: CanvasRenderingContext2D,
  stats: WrappedStats,
  fonts: PosterFonts,
  palette: PosterPalette,
  topBeerImg: HTMLImageElement | null,
  contentTop: number,
  availableH: number,
  hasHighlights: boolean,
): number {
  const topBeer = stats.topFive[0];
  if (!topBeer) return contentTop;

  const runnersUp = stats.topFive.slice(1, 3);
  const runnerRowH = 52;
  const runnerGap = 10;
  const runnersBlockH =
    runnersUp.length > 0
      ? 18 + runnersUp.length * runnerRowH + (runnersUp.length - 1) * runnerGap
      : 0;
  const podiumCardH = 236 + runnersBlockH;
  const topCardY = hasHighlights
    ? contentTop
    : contentTop + Math.max(0, (availableH - podiumCardH) / 2);

  drawRoundedRect(ctx, PAD_X, topCardY, INNER_W, podiumCardH, 30);
  const favGrad = ctx.createLinearGradient(
    PAD_X,
    topCardY,
    PAD_X + INNER_W,
    topCardY + podiumCardH,
  );
  favGrad.addColorStop(0, hexToRgba(palette.primary, 0.24));
  favGrad.addColorStop(1, hexToRgba(palette.base100, 0.96));
  ctx.fillStyle = favGrad;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(palette.primary, 0.55);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  let textStartX = PAD_X + 34;
  if (topBeerImg) {
    drawImageCover(ctx, topBeerImg, PAD_X + 26, topCardY + 24, 146, 178, 22);
    drawRoundedRect(ctx, PAD_X + 26, topCardY + 24, 146, 178, 22);
    ctx.strokeStyle = hexToRgba(palette.primary, 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
    textStartX = PAD_X + 200;
  }

  const availW = WIDTH - PAD_X - textStartX - 30;
  ctx.fillStyle = palette.primary;
  ctx.font = `800 19px ${fonts.sans}`;
  ctx.fillText(t('wrapped.poster.kickerTopBeer'), textStartX, topCardY + 52);

  const titleLayout = layoutWrappedText(
    ctx,
    topBeer.beer.name,
    900,
    38,
    24,
    availW,
    2,
    fonts.display,
  );
  ctx.fillStyle = palette.baseContent;
  ctx.font = `900 ${titleLayout.fontSize}px ${fonts.display}`;
  const titleLineH = Math.round(titleLayout.fontSize * 1.15);
  titleLayout.lines.forEach((line, idx) => {
    ctx.fillText(line, textStartX, topCardY + 94 + idx * titleLineH);
  });

  const afterTitleY = topCardY + 94 + (titleLayout.lines.length - 1) * titleLineH;
  const meta = `${topBeer.beer.brewery} · ${topBeer.beer.style}`;
  ctx.fillStyle = '#d6d3d1';
  fitSingleLineFont(ctx, meta, 600, 22, 15, availW, fonts.sans);
  ctx.fillText(meta, textStartX, afterTitleY + 32);

  const scoreLabel = `★ ${formatScore(topBeer.userScore)} / 10`;
  ctx.font = `900 22px ${fonts.sans}`;
  const pillW = ctx.measureText(scoreLabel).width + 34;
  const pillY = Math.min(topCardY + 168, afterTitleY + 46);
  drawRoundedRect(ctx, textStartX, pillY, pillW, 40, 20);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.fillStyle = palette.base300;
  ctx.fillText(scoreLabel, textStartX + 17, pillY + 28);

  if (runnersUp.length > 0) {
    const stripY = topCardY + 220;
    ctx.strokeStyle = hexToRgba(palette.primary, 0.2);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD_X + 26, stripY);
    ctx.lineTo(PAD_X + INNER_W - 26, stripY);
    ctx.stroke();

    const rowW = INNER_W - 52;
    runnersUp.forEach((item, idx) => {
      const sx = PAD_X + 26;
      const sy = stripY + 14 + idx * (runnerRowH + runnerGap);
      drawRoundedRect(ctx, sx, sy, rowW, runnerRowH, 16);
      ctx.fillStyle = hexToRgba(palette.base200, 0.65);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sx + 26, sy + runnerRowH / 2, 14, 0, Math.PI * 2);
      ctx.fillStyle = item.rank === 2 ? '#cbd5e1' : palette.secondary;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = item.rank === 2 ? '#0f172a' : '#ffffff';
      ctx.font = `900 16px ${fonts.sans}`;
      ctx.fillText(String(item.rank), sx + 26, sy + runnerRowH / 2 + 6);

      ctx.textAlign = 'left';
      ctx.fillStyle = palette.baseContent;
      const runnerLabel = `${item.beer.name} — ${item.beer.brewery}`;
      fitSingleLineFont(ctx, runnerLabel, 700, 20, 14, rowW - 135, fonts.sans);
      ctx.fillText(runnerLabel, sx + 52, sy + runnerRowH / 2 + 7);

      ctx.textAlign = 'right';
      ctx.fillStyle = palette.primary;
      ctx.font = `900 20px ${fonts.sans}`;
      ctx.fillText(formatScore(item.userScore), sx + rowW - 18, sy + runnerRowH / 2 + 7);
      ctx.textAlign = 'left';
    });
  }

  return topCardY + podiumCardH + 22;
}

function drawHighlightsGrid(
  ctx: CanvasRenderingContext2D,
  highlights: PosterHighlight[],
  fonts: PosterFonts,
  palette: PosterPalette,
  cursorY: number,
  contentBottom: number,
) {
  if (highlights.length === 0) return;

  const remainingH = contentBottom - cursorY;
  const rows = highlights.length <= 2 ? 1 : 2;
  const rowH = Math.min(182, Math.max(126, Math.floor((remainingH - (rows - 1) * GAP) / rows)));
  const totalGridH = rows * rowH + (rows - 1) * GAP;
  const gridStartY = cursorY + Math.max(0, Math.floor((remainingH - totalGridH) / 2));

  highlights.forEach((item, idx) => {
    const isFullWidth = highlights.length === 1 || (highlights.length === 3 && idx === 2);
    const col = isFullWidth ? 0 : idx % 2;
    const row = Math.floor(idx / 2);
    const w = isFullWidth ? INNER_W : (INNER_W - GAP) / 2;
    const hx = PAD_X + col * ((INNER_W - GAP) / 2 + GAP);
    const hy = gridStartY + row * (rowH + GAP);

    drawRoundedRect(ctx, hx, hy, w, rowH, 24);
    ctx.fillStyle = hexToRgba(palette.base100, 0.92);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawRoundedRect(ctx, hx + 16, hy + 22, 5, rowH - 44, 3);
    ctx.fillStyle = item.accent;
    ctx.fill();

    const textX = hx + 36;
    const swatchReserve = item.swatchHex ? 46 : 0;
    const maxTextW = w - 56 - swatchReserve;

    const titleLayout = layoutWrappedText(ctx, item.title, 900, 30, 20, maxTextW, 2, fonts.display);
    const titleLineH = Math.round(titleLayout.fontSize * 1.15);
    const subSize = fitSingleLineFont(ctx, item.sub, 600, 19, 14, maxTextW, fonts.sans);

    const blockH = 22 + titleLayout.lines.length * titleLineH + 24;
    const startY = hy + Math.max(26, Math.floor((rowH - blockH) / 2) + 14);

    if (item.swatchHex) {
      const swatchX = hx + w - 38;
      const swatchY = hy + 38;
      ctx.beginPath();
      ctx.arc(swatchX, swatchY, 16, 0, Math.PI * 2);
      ctx.fillStyle = item.swatchHex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = item.accent;
    ctx.font = `800 17px ${fonts.sans}`;
    ctx.fillText(item.kicker, textX, startY);

    ctx.fillStyle = palette.baseContent;
    ctx.font = `900 ${titleLayout.fontSize}px ${fonts.display}`;
    titleLayout.lines.forEach((line, lIdx) => {
      ctx.fillText(line, textX, startY + 34 + lIdx * titleLineH);
    });

    ctx.fillStyle = '#a8a29e';
    ctx.font = `600 ${subSize}px ${fonts.sans}`;
    ctx.fillText(item.sub, textX, startY + 34 + (titleLayout.lines.length - 1) * titleLineH + 28);
  });
}

function drawVerdictAndFooter(
  ctx: CanvasRenderingContext2D,
  stats: WrappedStats,
  verdictText: string,
  fonts: PosterFonts,
  palette: PosterPalette,
  verdictY: number,
  verdictH: number,
  footerY: number,
) {
  drawRoundedRect(ctx, PAD_X, verdictY, INNER_W, verdictH, 24);
  ctx.fillStyle = hexToRgba(palette.primary, 0.15);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(palette.primary, 0.42);
  ctx.lineWidth = 2;
  ctx.stroke();

  const verdictLayout = layoutWrappedText(
    ctx,
    verdictText,
    800,
    25,
    18,
    INNER_W - 56,
    2,
    fonts.sans,
  );
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.baseContent;
  ctx.font = `800 ${verdictLayout.fontSize}px ${fonts.sans}`;
  const vLineH = Math.round(verdictLayout.fontSize * 1.25);
  const vStartY =
    verdictY +
    verdictH / 2 -
    ((verdictLayout.lines.length - 1) * vLineH) / 2 +
    verdictLayout.fontSize * 0.35;
  verdictLayout.lines.forEach((line, idx) => {
    ctx.fillText(line, WIDTH / 2, vStartY + idx * vLineH);
  });

  ctx.fillStyle = 'rgba(214, 211, 209, 0.58)';
  ctx.font = `700 20px ${fonts.sans}`;
  ctx.fillText(`${brandConfig.name} ${stats.year}`, WIDTH / 2, footerY);
  ctx.textAlign = 'left';
}

/**
 * Generates a visually balanced 1080x1350 (4:5 portrait) PNG poster of the user's Wrapped results
 * using build-time brand theme colors and adaptive typography so text never truncates.
 */
export async function generateWrappedShareImage(options: WrappedShareImageOptions): Promise<Blob> {
  const { stats, verdictText } = options;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const topBeer = stats.topFive[0];
  const topBeerSrc = topBeer?.beer.image ? getBeerImageUrl(topBeer.beer, '600x0') : '';
  const fonts = resolveThemeFonts();
  const palette = resolvePosterPalette();
  const [mascotImg, topBeerImg] = await Promise.all([
    loadImage(resolveMascotAssetUrl('toast')),
    topBeerSrc ? loadImage(topBeerSrc) : Promise.resolve(null),
    document.fonts?.ready.catch(() => undefined) ?? Promise.resolve(),
  ]);

  drawPosterBackground(ctx, palette);
  const dividerY = drawPosterHeader(ctx, stats, fonts, palette, mascotImg);
  const contentTop = drawKpiRow(ctx, stats, fonts, palette, dividerY + 28);

  const highlights = selectPosterHighlights(stats, palette);
  const footerY = HEIGHT - 64;
  const verdictH = 96;
  const verdictY = footerY - 34 - verdictH;
  const contentBottom = verdictY - 26;

  const cursorY = drawPodiumCard(
    ctx,
    stats,
    fonts,
    palette,
    topBeerImg,
    contentTop,
    contentBottom - contentTop,
    highlights.length > 0,
  );
  drawHighlightsGrid(ctx, highlights, fonts, palette, cursorY, contentBottom);
  drawVerdictAndFooter(ctx, stats, verdictText, fonts, palette, verdictY, verdictH, footerY);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error(t('wrapped.poster.generateError')));
      }
    }, 'image/png');
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
