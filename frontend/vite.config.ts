import { defineConfig, loadEnv, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildBrandThemeCss,
  resolveBrandConfig,
  resolveBrandId,
  type BrandAssetsConfig,
  type BrandConfig,
  type BrandJsonConfig,
} from './src/services/brand.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const BRAND_ASSETS_ROOT = path.resolve(REPO_ROOT, 'brand-assets');

const OVERLAY_SKIP_FILES = new Set(['.gitkeep', 'LICENSE', 'brand.json']);

const MIME_TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
};

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function readBrandJson(dir: string): BrandJsonConfig {
  const filePath = path.join(dir, 'brand.json');
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as BrandJsonConfig;
}

function resolveBrandBundle(brandId: string): {
  defaultDir: string;
  customDir: string | null;
  brand: BrandConfig;
} {
  const defaultDir = path.join(BRAND_ASSETS_ROOT, 'default');
  const candidate = brandId !== 'default' ? path.join(BRAND_ASSETS_ROOT, brandId) : null;
  const customDir =
    candidate && fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()
      ? candidate
      : null;

  const defaultJson = readBrandJson(defaultDir);
  const customJson = customDir ? readBrandJson(customDir) : {};
  const mergedJson: BrandJsonConfig = {
    ...defaultJson,
    ...customJson,
    theme: {
      ...(defaultJson.theme ?? {}),
      ...(customJson.theme ?? {}),
    },
  };

  let assets: BrandAssetsConfig = { customMascotPoses: [] };
  if (customDir) {
    const mascotDir = path.join(customDir, 'mascot');
    const customMascotPoses =
      fs.existsSync(mascotDir) && fs.statSync(mascotDir).isDirectory()
        ? fs
            .readdirSync(mascotDir)
            .filter((file) => file.endsWith('.svg'))
            .map((file) => file.slice(0, -4))
        : [];

    let fallbackLogoUrl: string | undefined;
    if (fs.existsSync(path.join(customDir, 'logo.svg'))) {
      fallbackLogoUrl = '/logo.svg';
    } else if (fs.existsSync(path.join(customDir, 'logo.png'))) {
      fallbackLogoUrl = '/logo.png';
    }

    assets = { fallbackLogoUrl, customMascotPoses };
  }

  return {
    defaultDir,
    customDir,
    brand: resolveBrandConfig(mergedJson, assets),
  };
}

function copyAssetDir(srcDir: string, destDir: string): void {
  if (!fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (OVERLAY_SKIP_FILES.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyAssetDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function findFileInDirs(dirs: string[], relPath: string): string | null {
  for (const dir of dirs) {
    const candidate = path.resolve(dir, relPath);
    const inDir = candidate.startsWith(dir + path.sep);
    if (
      inDir &&
      !OVERLAY_SKIP_FILES.has(path.basename(candidate)) &&
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile()
    ) {
      return candidate;
    }
  }
  return null;
}

function buildWebManifest(brand: BrandConfig): string {
  const manifestPath = path.resolve(__dirname, 'public/site.webmanifest');
  const base = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  return JSON.stringify(
    {
      ...base,
      name: brand.name,
      short_name: brand.shortName,
      description: brand.tagline,
      theme_color: brand.theme.base200,
      background_color: brand.theme.base300,
    },
    null,
    2,
  );
}

function brandWhiteLabelPlugin(
  brand: BrandConfig,
  defaultDir: string,
  customDir: string | null,
): Plugin {
  const themeCss = buildBrandThemeCss(brand.theme);
  const serveDirs = customDir ? [customDir, defaultDir] : [defaultDir];
  let outDir = path.resolve(__dirname, 'dist');

  return {
    name: 'brand-whitelabel',
    enforce: 'pre',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? '').split('?')[0] || '';
        if (pathname === '/site.webmanifest') {
          res.setHeader('Content-Type', 'application/manifest+json');
          res.end(buildWebManifest(brand));
          return;
        }
        if (pathname.startsWith('/') && pathname.length > 1) {
          const hit = findFileInDirs(serveDirs, pathname.slice(1));
          if (hit) {
            const ext = path.extname(hit).toLowerCase();
            if (MIME_TYPES[ext]) {
              res.setHeader('Content-Type', MIME_TYPES[ext]);
            }
            fs.createReadStream(hit).pipe(res);
            return;
          }
        }
        next();
      });
    },
    transform(code, id) {
      if (id.split('?')[0]?.endsWith('/src/style.css')) {
        return `${code}\n/* Build-time white-label theme overrides */\n${themeCss}\n`;
      }
      return null;
    },
    transformIndexHtml(html, ctx) {
      const name = escapeHtmlAttr(brand.name);
      const tagline = escapeHtmlAttr(brand.tagline);
      const metaDesc = escapeHtmlAttr(
        brand.bannerSubtitle ||
          (brand.locale === 'en'
            ? `Discover unique handpicked craft beers with ${brand.name}`
            : `Ontdek unieke handgekozen speciaalbieren tot aan Kerstmis met ${brand.name}`),
      );
      const ogLocale = brand.locale === 'en' ? 'en_US' : 'nl_NL';
      const preloadTags = Object.keys(ctx.bundle ?? {})
        .filter((file) => /(?:outfit|fraunces)-latin-wght-normal.*\.woff2$/.test(file))
        .map(
          (file) =>
            `    <link rel="preload" href="/${file}" as="font" type="font/woff2" crossorigin />`,
        )
        .join('\n');
      return html
        .replace(/<html lang="[^"]*"/, `<html lang="${brand.locale}"`)
        .replace(
          /<meta property="og:locale" content="[^"]*" \/>/,
          `<meta property="og:locale" content="${ogLocale}" />`,
        )
        .replace(/<title>.*?<\/title>/, `<title>${name} | ${tagline}</title>`)
        .replace(
          /<meta name="theme-color" content="[^"]*" \/>/,
          `<meta name="theme-color" content="${brand.theme.base200}" />`,
        )
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
          `<meta name="description" content="${metaDesc}" />`,
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
          `<meta property="og:description" content="${metaDesc}" />`,
        )
        .replace(/Bier Adventbox/g, name)
        .replace('</head>', preloadTags ? `${preloadTags}\n  </head>` : '</head>');
    },
    closeBundle() {
      if (!fs.existsSync(outDir)) return;
      copyAssetDir(defaultDir, outDir);
      if (customDir) {
        copyAssetDir(customDir, outDir);
      }
      fs.writeFileSync(path.join(outDir, 'site.webmanifest'), buildWebManifest(brand), 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, REPO_ROOT, '');
  const brandId = resolveBrandId(process.env.BRAND ?? rootEnv.BRAND);
  const { defaultDir, customDir, brand } = resolveBrandBundle(brandId);

  return {
    plugins: [brandWhiteLabelPlugin(brand, defaultDir, customDir), vue(), tailwindcss()],
    define: {
      __BRAND_CONFIG__: JSON.stringify(brand),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      host: true,
    },
  };
});
