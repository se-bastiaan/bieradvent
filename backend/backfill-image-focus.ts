import PocketBase from 'pocketbase';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { detectFocusFromPixels } from '../frontend/src/services/imageFocus.ts';

const PB_URL = process.env.PB_URL || 'http://127.0.0.1:8090';
const SUPERUSER_EMAIL = process.env.SUPERUSER_EMAIL || 'admin@egelbier.nl';
const SUPERUSER_PASS = process.env.SUPERUSER_PASS || 'AdventEgel2026!';

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const FORCE = args.has('--force');

interface BeerRecord {
  id: string;
  name: string;
  image?: string;
  image_focus?: { x: number; y: number; zoom: number } | null;
}

function readBmpRgba(filePath: string): { rgba: Uint8ClampedArray; width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const pixelOffset = buf.readUInt32LE(10);
  const width = buf.readInt32LE(18);
  const rawHeight = buf.readInt32LE(22);
  const height = Math.abs(rawHeight);
  const topDown = rawHeight < 0;
  const bpp = buf.readUInt16LE(28);
  const bytesPerPixel = bpp / 8;

  if (bytesPerPixel < 3) {
    throw new Error(`Unsupported BMP bit depth: ${bpp}`);
  }

  const rowSize = Math.floor((bpp * width + 31) / 32) * 4;
  const rgba = new Uint8ClampedArray(width * height * 4);

  for (let y = 0; y < height; y++) {
    const srcY = topDown ? y : height - 1 - y;
    for (let x = 0; x < width; x++) {
      const srcIdx = pixelOffset + srcY * rowSize + x * bytesPerPixel;
      const dstIdx = (y * width + x) * 4;
      rgba[dstIdx] = buf[srcIdx + 2];
      rgba[dstIdx + 1] = buf[srcIdx + 1];
      rgba[dstIdx + 2] = buf[srcIdx];
      rgba[dstIdx + 3] = bytesPerPixel >= 4 ? buf[srcIdx + 3] : 255;
    }
  }

  return { rgba, width, height };
}

function convertToSmallBmp(inputPath: string, outputPath: string): void {
  if (process.platform === 'darwin') {
    execFileSync('sips', ['-Z', '160', '-s', 'format', 'bmp', inputPath, '--out', outputPath], {
      stdio: 'ignore',
    });
    return;
  }

  try {
    execFileSync('magick', [inputPath, '-resize', '160x160>', `bmp3:${outputPath}`], {
      stdio: 'ignore',
    });
  } catch {
    throw new Error(
      'Kon afbeelding niet decoderen. Op macOS wordt sips gebruikt; installeer ImageMagick (magick) op Linux.',
    );
  }
}

async function fetchImageBuffer(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} bij ophalen van ${url}`);
  }
  const arrayBuf = await res.arrayBuffer();
  return Buffer.from(arrayBuf);
}

async function main() {
  console.log(`🎯 Starten van image_focus backfill op ${PB_URL}...`);
  if (DRY_RUN) console.log('ℹ️  DRY-RUN modus: wijzigingen worden niet opgeslagen.');
  if (FORCE) console.log('ℹ️  FORCE modus: bestaande image_focus waarden worden overschreven.');

  const pb = new PocketBase(PB_URL);

  try {
    await pb.collection('_superusers').authWithPassword(SUPERUSER_EMAIL, SUPERUSER_PASS);
    console.log('✅ Superuser ingelogd.');
  } catch (err) {
    console.error('❌ Inloggen als superuser mislukt:', err);
    process.exit(1);
  }

  const beers = await pb.collection('beers').getFullList<BeerRecord>({ sort: 'unlock_date' });
  const targets = beers.filter((b) => Boolean(b.image) && (FORCE || !b.image_focus));

  console.log(
    `📦 ${beers.length} bieren gevonden, ${targets.length} komen in aanmerking voor focus-detectie.`,
  );

  if (targets.length === 0) {
    console.log('✨ Niets bij te werken.');
    return;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'egelbier-focus-'));
  let updated = 0;
  let failed = 0;

  try {
    for (const beer of targets) {
      try {
        const thumbUrl = pb.files.getURL(beer, beer.image!, { thumb: '0x600' });
        let imgBuf: Buffer;
        try {
          imgBuf = await fetchImageBuffer(thumbUrl);
        } catch {
          const origUrl = pb.files.getURL(beer, beer.image!);
          imgBuf = await fetchImageBuffer(origUrl);
        }

        const ext = path.extname(beer.image!) || '.jpg';
        const inputPath = path.join(tmpDir, `${beer.id}${ext}`);
        const bmpPath = path.join(tmpDir, `${beer.id}.bmp`);
        fs.writeFileSync(inputPath, imgBuf);

        convertToSmallBmp(inputPath, bmpPath);
        const { rgba, width, height } = readBmpRgba(bmpPath);
        const focus = detectFocusFromPixels(rgba, width, height);

        if (DRY_RUN) {
          console.log(`🔎 [dry-run] ${beer.name}: x=${focus.x}%, y=${focus.y}%, zoom=${focus.zoom}x`);
        } else {
          await pb.collection('beers').update(beer.id, { image_focus: focus });
          console.log(`✅ ${beer.name}: x=${focus.x}%, y=${focus.y}%, zoom=${focus.zoom}x`);
        }
        updated++;
      } catch (err) {
        failed++;
        console.error(`❌ ${beer.name} (${beer.id}):`, err instanceof Error ? err.message : err);
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log(
    `\n🎉 Klaar! ${updated} ${DRY_RUN ? 'geanalyseerd' : 'bijgewerkt'}, ${beers.length - targets.length} overgeslagen, ${failed} mislukt.`,
  );
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Onverwachte fout:', err);
  process.exit(1);
});
