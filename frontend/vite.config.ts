import { defineConfig, loadEnv, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildBrandThemeCss,
  resolveBrandConfig,
  type BrandAssetsConfig,
  type BrandConfig,
} from './src/services/brand.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const OVERLAY_SKIP_FILES = new Set(['.gitkeep', 'LICENSE']);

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

function resolveBrandAssetsOverlay(
  repoRoot: string,
  env: Record<string, string | undefined>,
): { overlayDir: string | null; assets: BrandAssetsConfig } {
  const configured = env.BRAND_ASSETS_DIR?.trim();
  const candidate = configured
    ? path.resolve(repoRoot, configured)
    : path.resolve(repoRoot, 'brand-assets');

  if (!fs.existsSync(candidate) || !fs.statSync(candidate).isDirectory()) {
    return { overlayDir: null, assets: { customMascotPoses: [] } };
  }

  const entries = fs.readdirSync(candidate).filter((name) => !OVERLAY_SKIP_FILES.has(name));
  if (entries.length === 0) {
    return { overlayDir: null, assets: { customMascotPoses: [] } };
  }

  const mascotDir = path.join(candidate, 'mascot');
  const customMascotPoses =
    fs.existsSync(mascotDir) && fs.statSync(mascotDir).isDirectory()
      ? fs
          .readdirSync(mascotDir)
          .filter((file) => file.endsWith('.svg'))
          .map((file) => file.slice(0, -4))
      : [];

  let fallbackLogoUrl: string | undefined;
  if (fs.existsSync(path.join(candidate, 'logo.svg'))) {
    fallbackLogoUrl = '/logo.svg';
  } else if (fs.existsSync(path.join(candidate, 'logo.png'))) {
    fallbackLogoUrl = '/logo.png';
  }

  return {
    overlayDir: candidate,
    assets: { fallbackLogoUrl, customMascotPoses },
  };
}

function copyOverlayDir(srcDir: string, destDir: string): void {
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (OVERLAY_SKIP_FILES.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyOverlayDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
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

function brandWhiteLabelPlugin(brand: BrandConfig, overlayDir: string | null): Plugin {
  const themeCss = buildBrandThemeCss(brand.theme);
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
        if (overlayDir && pathname.startsWith('/') && pathname.length > 1) {
          const relPath = pathname.slice(1);
          const candidate = path.resolve(overlayDir, relPath);
          const inOverlay = candidate.startsWith(overlayDir + path.sep);
          if (
            inOverlay &&
            !OVERLAY_SKIP_FILES.has(path.basename(candidate)) &&
            fs.existsSync(candidate) &&
            fs.statSync(candidate).isFile()
          ) {
            const ext = path.extname(candidate).toLowerCase();
            if (MIME_TYPES[ext]) {
              res.setHeader('Content-Type', MIME_TYPES[ext]);
            }
            fs.createReadStream(candidate).pipe(res);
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
      const preloadTags = Object.keys(ctx.bundle ?? {})
        .filter((file) => /(?:outfit|fraunces)-latin-wght-normal.*\.woff2$/.test(file))
        .map(
          (file) =>
            `    <link rel="preload" href="/${file}" as="font" type="font/woff2" crossorigin />`,
        )
        .join('\n');
      return html
        .replace(/<title>.*?<\/title>/, `<title>${name} | ${tagline}</title>`)
        .replace(
          /<meta name="theme-color" content="[^"]*" \/>/,
          `<meta name="theme-color" content="${brand.theme.base200}" />`,
        )
        .replace(/Bier Adventbox/g, name)
        .replace('</head>', preloadTags ? `${preloadTags}\n  </head>` : '</head>');
    },
    closeBundle() {
      if (!fs.existsSync(outDir)) return;
      if (overlayDir) {
        copyOverlayDir(overlayDir, outDir);
      }
      fs.writeFileSync(path.join(outDir, 'site.webmanifest'), buildWebManifest(brand), 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, REPO_ROOT, '');
  const mergedEnv = { ...rootEnv, ...process.env };
  const { overlayDir, assets } = resolveBrandAssetsOverlay(REPO_ROOT, mergedEnv);
  const brand = resolveBrandConfig(mergedEnv, assets);

  return {
    plugins: [brandWhiteLabelPlugin(brand, overlayDir), vue(), tailwindcss()],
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
