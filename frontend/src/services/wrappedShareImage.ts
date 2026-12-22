import type { WrappedStats } from '@/types';
import { formatScore } from './wrapped';
import { getBeerImageUrl } from './pocketbase';
import { brandConfig, resolveMascotAssetUrl } from './brand';
import { t } from '@/i18n';

export interface WrappedShareImageOptions {
  stats: WrappedStats;
  verdictText: string;
}

const WIDTH = 1080;
const HEIGHT = 1350;
const FALLBACK_SANS = "'Outfit Variable', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
const FALLBACK_DISPLAY = "'Fraunces Variable', Georgia, 'Times New Roman', serif";

function resolveThemeFonts(): { sans: string; display: string } {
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

/**
 * Generates a visually balanced 1080x1350 (4:5 portrait) PNG poster of the user's Wrapped results
 * with adaptive typography so text never gets truncated with ellipsis.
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
  const [mascotImg, topBeerImg] = await Promise.all([
    loadImage(resolveMascotAssetUrl('toast')),
    topBeerSrc ? loadImage(topBeerSrc) : Promise.resolve(null),
    document.fonts?.ready.catch(() => undefined) ?? Promise.resolve(),
  ]);

  // 1. Roasted-Malt Background & Ambient Glows
  const bgGrad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  bgGrad.addColorStop(0, '#140f0b');
  bgGrad.addColorStop(0.5, '#1e1610');
  bgGrad.addColorStop(1, '#0b0806');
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
  glowTop.addColorStop(0, 'rgba(245, 158, 11, 0.3)');
  glowTop.addColorStop(1, 'rgba(245, 158, 11, 0)');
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
  glowBottom.addColorStop(0, 'rgba(217, 119, 6, 0.24)');
  glowBottom.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = glowBottom;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle Carbonation Bubbles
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
    ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
    ctx.fill();
  });

  // Double Gold Poster Frame
  drawRoundedRect(ctx, 34, 34, WIDTH - 68, HEIGHT - 68, 42);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawRoundedRect(ctx, 44, 44, WIDTH - 88, HEIGHT - 88, 34);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 2. Header
  const padX = 76;
  const innerW = WIDTH - padX * 2;
  const gap = 20;

  ctx.fillStyle = '#fbbf24';
  ctx.font = `800 22px ${fonts.sans}`;
  ctx.fillText(t('wrapped.poster.officialRecap'), padX, 128);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 58px ${fonts.display}`;
  ctx.fillText(`${brandConfig.shortName} Wrapped ${stats.year}`, padX, 194);

  ctx.fillStyle = '#d6d3d1';
  ctx.font = `600 24px ${fonts.sans}`;
  ctx.fillText(t('wrapped.poster.subtitle'), padX, 234);

  // Framed Mascot Medallion (top-right)
  const medX = WIDTH - padX - 66;
  const medY = 154;
  ctx.beginPath();
  ctx.arc(medX, medY, 66, 0, Math.PI * 2);
  const medGrad = ctx.createLinearGradient(medX - 66, medY - 66, medX + 66, medY + 66);
  medGrad.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
  medGrad.addColorStop(1, 'rgba(30, 22, 16, 0.92)');
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();

  if (mascotImg) {
    ctx.drawImage(mascotImg, medX - 52, medY - 52, 104, 104);
  }

  // Divider
  const dividerY = 260;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, dividerY);
  ctx.lineTo(WIDTH - padX, dividerY);
  ctx.stroke();

  // 3. 4 KPI Tiles
  const kpiY = dividerY + 28;
  const tileW = (innerW - gap * 3) / 4;
  const tileH = 136;

  const kpis = [
    {
      label: t('wrapped.poster.kpiRated'),
      value: `${stats.reviewedBeers}/${stats.totalBeers}`,
      color: '#fbbf24',
    },
    {
      label: t('wrapped.poster.kpiAvg'),
      value: stats.hasReviews ? formatScore(stats.averageScore) : '—',
      color: '#f59e0b',
    },
    { label: t('wrapped.poster.kpiOnTime'), value: `${stats.sameDayCount}`, color: '#34d399' },
    {
      label: t('wrapped.poster.kpiStreak'),
      value: t('wrapped.summary.streakValue', { count: stats.longestSameDayStreak }),
      color: '#fb923c',
    },
  ];

  kpis.forEach((kpi, idx) => {
    const tx = padX + idx * (tileW + gap);
    drawRoundedRect(ctx, tx, kpiY, tileW, tileH, 24);
    ctx.fillStyle = 'rgba(28, 21, 16, 0.94)';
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

  // Build Highlights pool (up to 4 rich personal/group tiles)
  const highlights: Array<{
    kicker: string;
    title: string;
    sub: string;
    accent: string;
    swatchHex?: string;
  }> = [];
  if (stats.soulColour) {
    highlights.push({
      kicker: t('wrapped.poster.kickerSoulColour'),
      title: stats.soulColour.colourName,
      sub: `${stats.soulColour.ebc} EBC · ${stats.soulColour.vibeLabel}`,
      accent: '#fbbf24',
      swatchHex: stats.soulColour.hex,
    });
  }
  if (stats.beerAge) {
    highlights.push({
      kicker: t('wrapped.poster.kickerBeerAge'),
      title: t('wrapped.summary.beerAgeValue', { age: stats.beerAge.age }),
      sub: stats.beerAge.personaTitle,
      accent: '#fbbf24',
    });
  }
  if (stats.tastingProfile.mostUsedTag) {
    highlights.push({
      kicker: t('wrapped.poster.kickerTastingProfile'),
      title: stats.tastingProfile.mostUsedTag.tag,
      sub: t('wrapped.poster.tastingProfileSub', {
        percent: stats.tastingProfile.mostUsedTag.percentage,
      }),
      accent: '#fb923c',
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
      accent: '#34d399',
    });
  } else if (stats.earliestBeer) {
    highlights.push({
      kicker: t('wrapped.poster.kickerEarliest'),
      title: stats.earliestBeer.formattedTime,
      sub: stats.earliestBeer.beer.name,
      accent: '#f59e0b',
    });
  }

  const chosenHighlights = highlights.slice(0, 4);

  // Anchor bottom Verdict & Footer
  const footerY = HEIGHT - 64;
  const verdictH = 96;
  const verdictY = footerY - 34 - verdictH;

  const contentTop = kpiY + tileH + 26;
  const contentBottom = verdictY - 26;
  const availableH = contentBottom - contentTop;

  // 4. Top-3 Podium Card (#1 Spotlight + full-width #2 & #3 rows so names never clip)
  const runnersUp = stats.topFive.slice(1, 3);
  const runnerRowH = 52;
  const runnerGap = 10;
  const runnersBlockH =
    runnersUp.length > 0
      ? 18 + runnersUp.length * runnerRowH + (runnersUp.length - 1) * runnerGap
      : 0;
  const podiumCardH = topBeer ? 236 + runnersBlockH : 0;
  let cursorY = contentTop;

  if (topBeer) {
    const topCardY =
      chosenHighlights.length === 0
        ? contentTop + Math.max(0, (availableH - podiumCardH) / 2)
        : cursorY;

    drawRoundedRect(ctx, padX, topCardY, innerW, podiumCardH, 30);
    const favGrad = ctx.createLinearGradient(padX, topCardY, padX + innerW, topCardY + podiumCardH);
    favGrad.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
    favGrad.addColorStop(1, 'rgba(26, 20, 15, 0.96)');
    ctx.fillStyle = favGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    let textStartX = padX + 34;
    if (topBeerImg) {
      drawImageCover(ctx, topBeerImg, padX + 26, topCardY + 24, 146, 178, 22);
      drawRoundedRect(ctx, padX + 26, topCardY + 24, 146, 178, 22);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
      textStartX = padX + 200;
    }

    const availW = WIDTH - padX - textStartX - 30;

    ctx.fillStyle = '#fbbf24';
    ctx.font = `800 19px ${fonts.sans}`;
    ctx.fillText(t('wrapped.poster.kickerTopBeer'), textStartX, topCardY + 52);

    // #1 Beer name: adaptive 1-2 lines, never truncated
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
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${titleLayout.fontSize}px ${fonts.display}`;
    const titleLineH = Math.round(titleLayout.fontSize * 1.15);
    titleLayout.lines.forEach((line, idx) => {
      ctx.fillText(line, textStartX, topCardY + 94 + idx * titleLineH);
    });

    const afterTitleY = topCardY + 94 + (titleLayout.lines.length - 1) * titleLineH;

    // Brewery & style: adaptive single line
    const meta = `${topBeer.beer.brewery} · ${topBeer.beer.style}`;
    ctx.fillStyle = '#d6d3d1';
    fitSingleLineFont(ctx, meta, 600, 22, 15, availW, fonts.sans);
    ctx.fillText(meta, textStartX, afterTitleY + 32);

    // Score pill
    const scoreLabel = `★ ${formatScore(topBeer.userScore)} / 10`;
    ctx.font = `900 22px ${fonts.sans}`;
    const pillW = ctx.measureText(scoreLabel).width + 34;
    const pillY = Math.min(topCardY + 168, afterTitleY + 46);
    drawRoundedRect(ctx, textStartX, pillY, pillW, 40, 20);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.fillStyle = '#120e08';
    ctx.fillText(scoreLabel, textStartX + 17, pillY + 28);

    // Full-width #2 & #3 Rows (plenty of room so long beer names never clip!)
    if (runnersUp.length > 0) {
      const stripY = topCardY + 220;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX + 26, stripY);
      ctx.lineTo(padX + innerW - 26, stripY);
      ctx.stroke();

      const rowW = innerW - 52;
      runnersUp.forEach((item, idx) => {
        const sx = padX + 26;
        const sy = stripY + 14 + idx * (runnerRowH + runnerGap);
        drawRoundedRect(ctx, sx, sy, rowW, runnerRowH, 16);
        ctx.fillStyle = 'rgba(18, 14, 10, 0.65)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Rank badge
        ctx.beginPath();
        ctx.arc(sx + 26, sy + runnerRowH / 2, 14, 0, Math.PI * 2);
        ctx.fillStyle = item.rank === 2 ? '#cbd5e1' : '#b45309';
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = item.rank === 2 ? '#0f172a' : '#ffffff';
        ctx.font = `900 16px ${fonts.sans}`;
        ctx.fillText(String(item.rank), sx + 26, sy + runnerRowH / 2 + 6);

        // Full beer name + brewery (auto-sized, no ellipsis)
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f5f5f4';
        const runnerLabel = `${item.beer.name} — ${item.beer.brewery}`;
        fitSingleLineFont(ctx, runnerLabel, 700, 20, 14, rowW - 135, fonts.sans);
        ctx.fillText(runnerLabel, sx + 52, sy + runnerRowH / 2 + 7);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#fbbf24';
        ctx.font = `900 20px ${fonts.sans}`;
        ctx.fillText(formatScore(item.userScore), sx + rowW - 18, sy + runnerRowH / 2 + 7);
        ctx.textAlign = 'left';
      });
    }

    cursorY = topCardY + podiumCardH + 22;
  }

  // 5. Smart Highlight Grid (adaptive typography + 2-line wrap, zero ellipsis!)
  if (chosenHighlights.length > 0) {
    const remainingH = contentBottom - cursorY;
    const rows = chosenHighlights.length <= 2 ? 1 : 2;
    const rowH = Math.min(182, Math.max(126, Math.floor((remainingH - (rows - 1) * gap) / rows)));
    const totalGridH = rows * rowH + (rows - 1) * gap;
    const gridStartY = cursorY + Math.max(0, Math.floor((remainingH - totalGridH) / 2));

    chosenHighlights.forEach((item, idx) => {
      const isFullWidth =
        chosenHighlights.length === 1 || (chosenHighlights.length === 3 && idx === 2);
      const col = isFullWidth ? 0 : idx % 2;
      const row = Math.floor(idx / 2);
      const w = isFullWidth ? innerW : (innerW - gap) / 2;
      const hx = padX + col * ((innerW - gap) / 2 + gap);
      const hy = gridStartY + row * (rowH + gap);

      drawRoundedRect(ctx, hx, hy, w, rowH, 24);
      ctx.fillStyle = 'rgba(28, 21, 16, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subtle left accent bar
      drawRoundedRect(ctx, hx + 16, hy + 22, 5, rowH - 44, 3);
      ctx.fillStyle = item.accent;
      ctx.fill();

      const textX = hx + 36;
      const swatchReserve = item.swatchHex ? 46 : 0;
      const maxTextW = w - 56 - swatchReserve;

      const titleLayout = layoutWrappedText(
        ctx,
        item.title,
        900,
        30,
        20,
        maxTextW,
        2,
        fonts.display,
      );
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

      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${titleLayout.fontSize}px ${fonts.display}`;
      titleLayout.lines.forEach((line, lIdx) => {
        ctx.fillText(line, textX, startY + 34 + lIdx * titleLineH);
      });

      ctx.fillStyle = '#a8a29e';
      ctx.font = `600 ${subSize}px ${fonts.sans}`;
      ctx.fillText(item.sub, textX, startY + 34 + (titleLayout.lines.length - 1) * titleLineH + 28);
    });
  }

  // 6. Verdict Banner (adaptive 1-2 lines, never truncated)
  drawRoundedRect(ctx, padX, verdictY, innerW, verdictH, 24);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const verdictLayout = layoutWrappedText(
    ctx,
    verdictText,
    800,
    25,
    18,
    innerW - 56,
    2,
    fonts.sans,
  );
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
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

  // 7. Footer
  ctx.fillStyle = 'rgba(214, 211, 209, 0.58)';
  ctx.font = `700 20px ${fonts.sans}`;
  ctx.fillText(`${brandConfig.name} ${stats.year}`, WIDTH / 2, footerY);
  ctx.textAlign = 'left';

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
