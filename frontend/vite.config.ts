import { defineConfig, loadEnv, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBrandThemeCss, resolveBrandConfig, type BrandConfig } from './src/services/brand.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function brandWhiteLabelPlugin(brand: BrandConfig): Plugin {
  const themeCss = buildBrandThemeCss(brand.theme);

  return {
    name: 'brand-whitelabel',
    enforce: 'pre',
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
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, path.resolve(__dirname, '..'), '');
  const brand = resolveBrandConfig({ ...rootEnv, ...process.env });

  return {
    plugins: [brandWhiteLabelPlugin(brand), vue(), tailwindcss()],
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
