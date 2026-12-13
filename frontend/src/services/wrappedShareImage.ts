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
 * Generates a visually balanced 1080x1350 (4:5 portrait) PNG poster of the user's Wrapped results.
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

  const topBeer = stats.topFive[0];
  const topBeerSrc = topBeer?.beer.image ? getBeerImageUrl(topBeer.beer, '600x0') : '';
  const [mascotImg, topBeerImg] = await Promise.all([
    loadImage('/mascot/toast.svg'),
    topBeerSrc ? loadImage(topBeerSrc) : Promise.resolve(null),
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
  ctx.font = `800 22px ${FONT_FAMILY}`;
  ctx.fillText('OFFICIËLE TERUGBLIK', padX, 110);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 56px ${FONT_FAMILY}`;
  ctx.fillText(`Egel Bier Wrapped ${stats.year}`, padX, 174);

  // User name pill
  ctx.font = `800 25px ${FONT_FAMILY}`;
  const nameLabel = truncateText(ctx, `Proever · ${firstName}`, 640);
  const namePillW = ctx.measureText(nameLabel).width + 36;
  drawRoundedRect(ctx, padX, 194, namePillW, 42, 21);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.fillText(nameLabel, padX + 18, 223);

  // Framed Mascot Medallion (top-right)
  const medX = WIDTH - padX - 68;
  const medY = 154;
  ctx.beginPath();
  ctx.arc(medX, medY, 68, 0, Math.PI * 2);
  const medGrad = ctx.createLinearGradient(medX - 68, medY - 68, medX + 68, medY + 68);
  medGrad.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
  medGrad.addColorStop(1, 'rgba(30, 22, 16, 0.92)');
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();

  if (mascotImg) {
    ctx.drawImage(mascotImg, medX - 54, medY - 54, 108, 108);
  }

  // Divider
  const dividerY = 264;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, dividerY);
  ctx.lineTo(WIDTH - padX, dividerY);
  ctx.stroke();

  // 3. 4 KPI Tiles
  const kpiY = dividerY + 30;
  const tileW = (innerW - gap * 3) / 4;
  const tileH = 142;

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
    drawRoundedRect(ctx, tx, kpiY, tileW, tileH, 24);
    ctx.fillStyle = 'rgba(28, 21, 16, 0.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = kpi.color;
    ctx.font = `900 44px ${FONT_FAMILY}`;
    ctx.fillText(kpi.value, tx + tileW / 2, kpiY + 74);

    ctx.fillStyle = '#a8a29e';
    ctx.font = `800 17px ${FONT_FAMILY}`;
    ctx.fillText(kpi.label, tx + tileW / 2, kpiY + 112);
  });
  ctx.textAlign = 'left';

  // Build Highlights pool (up to 4 rich personal/group tiles)
  const highlights: Array<{ kicker: string; title: string; sub: string; accent: string }> = [];
  if (stats.beerAge) {
    highlights.push({
      kicker: 'BIERLEEFTIJD',
      title: `${stats.beerAge.age} bierjaar`,
      sub: stats.beerAge.personaTitle,
      accent: '#fbbf24',
    });
  }
  if (stats.tastingProfile.mostUsedTag) {
    highlights.push({
      kicker: 'SMAAKPROFIEL',
      title: stats.tastingProfile.mostUsedTag.tag,
      sub: `In ${stats.tastingProfile.mostUsedTag.percentage}% van je notities`,
      accent: '#fb923c',
    });
  }
  if (stats.beerBuddy) {
    highlights.push({
      kicker: 'BIERBUDDY',
      title: `${stats.beerBuddy.userName.split(' ')[0]} · ${stats.beerBuddy.matchPercentage}%`,
      sub: `${stats.beerBuddy.sharedBeersCount} bieren samen geproefd`,
      accent: '#818cf8',
    });
  }
  if (stats.communityFavorite) {
    highlights.push({
      kicker: 'PUBLIEKSFAVORIET',
      title: stats.communityFavorite.beer.name,
      sub: `Groepsscore: ${formatScore(stats.communityFavorite.averageScore)}`,
      accent: '#34d399',
    });
  } else if (stats.earliestBeer) {
    highlights.push({
      kicker: 'VROEGSTE BIERTJE',
      title: stats.earliestBeer.formattedTime,
      sub: stats.earliestBeer.beer.name,
      accent: '#f59e0b',
    });
  }

  const chosenHighlights = highlights.slice(0, 4);

  // Anchor bottom Verdict & Footer so vertical spacing is always balanced (no dead voids!)
  const footerY = HEIGHT - 66;
  const verdictH = 92;
  const verdictY = footerY - 36 - verdictH;

  // Compute remaining vertical space between KPI row and Verdict banner
  const contentTop = kpiY + tileH + 28;
  const contentBottom = verdictY - 28;
  const availableH = contentBottom - contentTop;

  // 4. Top-3 Podium Card (#1 Spotlight + #2/#3 strip)
  const runnersUp = stats.topFive.slice(1, 3);
  const podiumCardH = topBeer ? (runnersUp.length > 0 ? 316 : 244) : 0;
  let cursorY = contentTop;

  if (topBeer) {
    // If no highlights exist, center the podium card gracefully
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
      drawImageCover(ctx, topBeerImg, padX + 26, topCardY + 26, 148, 180, 22);
      drawRoundedRect(ctx, padX + 26, topCardY + 26, 148, 180, 22);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
      textStartX = padX + 202;
    }

    const availW = WIDTH - padX - textStartX - 32;

    ctx.fillStyle = '#fbbf24';
    ctx.font = `800 20px ${FONT_FAMILY}`;
    ctx.fillText('JOUW #1 FAVORIETE BIER', textStartX, topCardY + 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 40px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, topBeer.beer.name, availW), textStartX, topCardY + 112);

    ctx.fillStyle = '#d6d3d1';
    ctx.font = `600 23px ${FONT_FAMILY}`;
    const meta = `${topBeer.beer.brewery} · ${topBeer.beer.style}`;
    ctx.fillText(truncateText(ctx, meta, availW), textStartX, topCardY + 148);

    const scoreLabel = `★ ${formatScore(topBeer.userScore)} / 10`;
    ctx.font = `900 23px ${FONT_FAMILY}`;
    const pillW = ctx.measureText(scoreLabel).width + 36;
    drawRoundedRect(ctx, textStartX, topCardY + 166, pillW, 42, 21);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.fillStyle = '#120e08';
    ctx.fillText(scoreLabel, textStartX + 18, topCardY + 195);

    // Compact #2 & #3 Podium Strip
    if (runnersUp.length > 0) {
      const stripY = topCardY + 228;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX + 26, stripY);
      ctx.lineTo(padX + innerW - 26, stripY);
      ctx.stroke();

      const subW = (innerW - 52 - (runnersUp.length - 1) * 18) / runnersUp.length;
      runnersUp.forEach((item, idx) => {
        const sx = padX + 26 + idx * (subW + 18);
        const sy = stripY + 16;
        drawRoundedRect(ctx, sx, sy, subW, 56, 16);
        ctx.fillStyle = 'rgba(18, 14, 10, 0.65)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Rank badge
        ctx.beginPath();
        ctx.arc(sx + 26, sy + 28, 14, 0, Math.PI * 2);
        ctx.fillStyle = item.rank === 2 ? '#cbd5e1' : '#b45309';
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = item.rank === 2 ? '#0f172a' : '#ffffff';
        ctx.font = `900 16px ${FONT_FAMILY}`;
        ctx.fillText(String(item.rank), sx + 26, sy + 34);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#f5f5f4';
        ctx.font = `800 20px ${FONT_FAMILY}`;
        ctx.fillText(truncateText(ctx, item.beer.name, subW - 122), sx + 50, sy + 35);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#fbbf24';
        ctx.font = `900 20px ${FONT_FAMILY}`;
        ctx.fillText(formatScore(item.userScore), sx + subW - 16, sy + 35);
        ctx.textAlign = 'left';
      });
    }

    cursorY = topCardY + podiumCardH + 26;
  }

  // 5. Smart Highlight Grid (stretches cleanly into remaining height, zero orphan holes!)
  if (chosenHighlights.length > 0) {
    const remainingH = contentBottom - cursorY;
    const rows = chosenHighlights.length <= 2 ? 1 : 2;
    const rowH = Math.min(188, Math.max(132, Math.floor((remainingH - (rows - 1) * gap) / rows)));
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
      drawRoundedRect(ctx, hx + 16, hy + 24, 5, rowH - 48, 3);
      ctx.fillStyle = item.accent;
      ctx.fill();

      const textX = hx + 36;
      const maxTextW = w - 58;
      const centerOffset = Math.max(0, (rowH - 126) / 2);

      ctx.fillStyle = item.accent;
      ctx.font = `800 18px ${FONT_FAMILY}`;
      ctx.fillText(item.kicker, textX, hy + 40 + centerOffset);

      ctx.fillStyle = '#ffffff';
      ctx.font = `900 32px ${FONT_FAMILY}`;
      ctx.fillText(truncateText(ctx, item.title, maxTextW), textX, hy + 84 + centerOffset);

      ctx.fillStyle = '#a8a29e';
      ctx.font = `600 20px ${FONT_FAMILY}`;
      ctx.fillText(truncateText(ctx, item.sub, maxTextW), textX, hy + 118 + centerOffset);
    });
  }

  // 6. Verdict Banner (anchored cleanly above footer)
  drawRoundedRect(ctx, padX, verdictY, innerW, verdictH, 24);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = `800 26px ${FONT_FAMILY}`;
  ctx.fillText(truncateText(ctx, verdictText, innerW - 48), WIDTH / 2, verdictY + 55);

  // 7. Footer
  ctx.fillStyle = 'rgba(214, 211, 209, 0.58)';
  ctx.font = `700 20px ${FONT_FAMILY}`;
  ctx.fillText(`Egel Bier Adventbox ${stats.year}`, WIDTH / 2, footerY);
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
