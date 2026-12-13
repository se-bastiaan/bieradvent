import type { WrappedStats } from '@/types';
import { formatScore } from './wrapped';
import { getBeerImageUrl } from './pocketbase';

export interface WrappedShareImageOptions {
  stats: WrappedStats;
  userName?: string;
  verdictText: string;
}

const WIDTH = 1080;
const HEIGHT = 1350;
const FONT_FAMILY = "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";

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
    img.onload = () => finish(img);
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

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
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
 * Generates a crisp 1080x1350 (4:5 portrait) PNG poster of the user's Wrapped results.
 */
export async function generateWrappedShareImage(options: WrappedShareImageOptions): Promise<Blob> {
  const { stats, userName, verdictText } = options;
  const firstName = userName?.split(' ')[0] || 'Bierproever';

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Load mascot and #1 beer image in parallel (non-fatal if either fails)
  const topBeer = stats.topFive[0];
  const topBeerSrc = topBeer?.beer.image ? getBeerImageUrl(topBeer.beer, '600x0') : '';
  const [mascotImg, topBeerImg] = await Promise.all([
    loadImage('/mascot/toast.svg'),
    topBeerSrc ? loadImage(topBeerSrc) : Promise.resolve(null),
  ]);

  // 1. Rich Roasted-Malt Background
  const bgGrad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  bgGrad.addColorStop(0, '#140f0b');
  bgGrad.addColorStop(0.55, '#1d150f');
  bgGrad.addColorStop(1, '#0c0907');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Ambient Radial Glows
  const glowTop = ctx.createRadialGradient(
    WIDTH * 0.85,
    HEIGHT * 0.1,
    20,
    WIDTH * 0.85,
    HEIGHT * 0.1,
    460,
  );
  glowTop.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
  glowTop.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glowBottom = ctx.createRadialGradient(
    WIDTH * 0.15,
    HEIGHT * 0.88,
    20,
    WIDTH * 0.15,
    HEIGHT * 0.88,
    440,
  );
  glowBottom.addColorStop(0, 'rgba(217, 119, 6, 0.22)');
  glowBottom.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = glowBottom;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle Carbonation Bubbles
  const bubbles = [
    [95, 220, 6],
    [160, 1120, 8],
    [965, 360, 7],
    [990, 940, 5],
    [880, 1210, 9],
    [220, 880, 5],
    [540, 1180, 6],
  ];
  bubbles.forEach(([bx, by, br]) => {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
    ctx.fill();
  });

  // Outer Gold Frame
  drawRoundedRect(ctx, 36, 36, WIDTH - 72, HEIGHT - 72, 42);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Header
  const padX = 76;
  let y = 112;

  ctx.fillStyle = '#fbbf24';
  ctx.font = `800 22px ${FONT_FAMILY}`;
  ctx.fillText('OFFICIËLE TERUGBLIK', padX, y);

  y += 66;
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 58px ${FONT_FAMILY}`;
  ctx.fillText(`Egel Bier Wrapped ${stats.year}`, padX, y);

  y += 46;
  ctx.fillStyle = '#d6d3d1';
  ctx.font = `700 30px ${FONT_FAMILY}`;
  ctx.fillText(truncateText(ctx, firstName, 660), padX, y);

  if (mascotImg) {
    ctx.drawImage(mascotImg, WIDTH - padX - 132, 90, 132, 132);
  }

  // Divider line
  y += 38;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(WIDTH - padX, y);
  ctx.stroke();

  // 3. 4 KPI Tiles
  y += 36;
  const innerW = WIDTH - padX * 2;
  const gap = 20;
  const tileW = (innerW - gap * 3) / 4;
  const tileH = 148;

  const kpis = [
    { label: 'BEOORDEELD', value: `${stats.reviewedBeers}/${stats.totalBeers}`, color: '#fbbf24' },
    {
      label: 'GEM. SCORE',
      value: stats.hasReviews ? formatScore(stats.averageScore) : '—',
      color: '#f59e0b',
    },
    { label: 'OP TIJD', value: `${stats.sameDayCount}`, color: '#34d399' },
    { label: 'STREAK', value: `${stats.longestSameDayStreak} dg`, color: '#fb923c' },
  ];

  kpis.forEach((kpi, idx) => {
    const tx = padX + idx * (tileW + gap);
    drawRoundedRect(ctx, tx, y, tileW, tileH, 24);
    ctx.fillStyle = 'rgba(30, 23, 18, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = kpi.color;
    ctx.font = `900 46px ${FONT_FAMILY}`;
    ctx.fillText(kpi.value, tx + tileW / 2, y + 78);

    ctx.fillStyle = '#a8a29e';
    ctx.font = `800 17px ${FONT_FAMILY}`;
    ctx.fillText(kpi.label, tx + tileW / 2, y + 118);
  });
  ctx.textAlign = 'left';

  // 4. #1 Favorite Beer Spotlight Card
  y += tileH + 34;
  if (topBeer) {
    const cardH = 236;
    drawRoundedRect(ctx, padX, y, innerW, cardH, 30);
    const favGrad = ctx.createLinearGradient(padX, y, padX + innerW, y + cardH);
    favGrad.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    favGrad.addColorStop(1, 'rgba(28, 21, 16, 0.95)');
    ctx.fillStyle = favGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    let textStartX = padX + 32;
    if (topBeerImg) {
      drawImageCover(ctx, topBeerImg, padX + 26, y + 26, 152, 184, 22);
      drawRoundedRect(ctx, padX + 26, y + 26, 152, 184, 22);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      textStartX = padX + 206;
    }

    const availW = WIDTH - padX - textStartX - 32;

    ctx.fillStyle = '#fbbf24';
    ctx.font = `800 20px ${FONT_FAMILY}`;
    ctx.fillText('JOUW #1 FAVORIETE BIER', textStartX, y + 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 40px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, topBeer.beer.name, availW), textStartX, y + 116);

    ctx.fillStyle = '#d6d3d1';
    ctx.font = `600 24px ${FONT_FAMILY}`;
    const meta = `${topBeer.beer.brewery} · ${topBeer.beer.style}`;
    ctx.fillText(truncateText(ctx, meta, availW), textStartX, y + 154);

    // Golden score pill
    const scoreLabel = `★ ${formatScore(topBeer.userScore)} / 10`;
    ctx.font = `900 24px ${FONT_FAMILY}`;
    const pillW = ctx.measureText(scoreLabel).width + 38;
    drawRoundedRect(ctx, textStartX, y + 172, pillW, 44, 22);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.fillStyle = '#120e08';
    ctx.fillText(scoreLabel, textStartX + 19, y + 202);

    y += cardH + 30;
  }

  // 5. Personal Highlight Tiles (2-column grid)
  const highlights: Array<{ kicker: string; title: string; sub: string; accent: string }> = [];
  if (stats.beerAge) {
    highlights.push({
      kicker: 'BIERLEEFTIJD',
      title: `${stats.beerAge.age} bierjaar`,
      sub: stats.beerAge.personaTitle,
      accent: '#fbbf24',
    });
  }
  if (stats.beerBuddy) {
    highlights.push({
      kicker: 'BIERBUDDY',
      title: `${stats.beerBuddy.userName.split(' ')[0]} (${stats.beerBuddy.matchPercentage}%)`,
      sub: `${stats.beerBuddy.sharedBeersCount} bieren samen geproefd`,
      accent: '#818cf8',
    });
  }
  if (stats.earliestBeer) {
    highlights.push({
      kicker: 'VROEGSTE BIERTJE',
      title: stats.earliestBeer.formattedTime,
      sub: stats.earliestBeer.beer.name,
      accent: '#f59e0b',
    });
  }
  if (stats.communityFavorite) {
    highlights.push({
      kicker: 'PUBLIEKSFAVORIET',
      title: stats.communityFavorite.beer.name,
      sub: `Groepsscore: ${formatScore(stats.communityFavorite.averageScore)}`,
      accent: '#34d399',
    });
  }

  const colW = (innerW - gap) / 2;
  const hTileH = 148;
  highlights.slice(0, 4).forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const hx = padX + col * (colW + gap);
    const hy = y + row * (hTileH + gap);

    drawRoundedRect(ctx, hx, hy, colW, hTileH, 24);
    ctx.fillStyle = 'rgba(28, 21, 16, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = item.accent;
    ctx.font = `800 18px ${FONT_FAMILY}`;
    ctx.fillText(item.kicker, hx + 26, hy + 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 32px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, item.title, colW - 52), hx + 26, hy + 88);

    ctx.fillStyle = '#a8a29e';
    ctx.font = `600 20px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, item.sub, colW - 52), hx + 26, hy + 122);
  });

  const rows = Math.ceil(Math.min(4, highlights.length) / 2);
  if (rows > 0) {
    y += rows * hTileH + (rows - 1) * gap + 32;
  }

  // 6. Verdict Banner
  const verdictH = 92;
  const verdictY = Math.min(y, HEIGHT - 196);
  drawRoundedRect(ctx, padX, verdictY, innerW, verdictH, 24);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.38)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = `800 26px ${FONT_FAMILY}`;
  ctx.fillText(truncateText(ctx, verdictText, innerW - 48), WIDTH / 2, verdictY + 55);

  // 7. Footer
  ctx.fillStyle = 'rgba(214, 211, 209, 0.55)';
  ctx.font = `700 20px ${FONT_FAMILY}`;
  ctx.fillText(`Egel Bier Adventbox ${stats.year}`, WIDTH / 2, HEIGHT - 66);
  ctx.textAlign = 'left';

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Kon Wrapped-afbeelding niet genereren.'));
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
