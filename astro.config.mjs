import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://astro.build/config
export default defineConfig({
  site: 'https://vaultcms.org',
  integrations: [react(), tailwind()],
  // Fully static, with no adapter. The two /api/* endpoints are standalone
  // Netlify Functions in netlify/functions/. With the Astro Netlify adapter
  // installed, every unknown URL (bot scans) ran its SSR function just to render
  // the 404; without it Netlify serves dist/404.html from the CDN. If a page ever
  // needs a server, run `pnpm add @astrojs/netlify`, add `adapter: netlify()`
  // here, and mark that route `export const prerender = false`; expect 404s to run
  // through a function again.
  output: 'static',
  // Self-hosted at build time so no request goes to Google at runtime. Only the
  // weights the site actually renders: DM Sans 400 body, 500 tabs and labels,
  // 600 badge and carousel captions; Plex Mono only appears in inline code.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'DM Sans',
      cssVariable: '--font-sans',
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
  ],
  vite: {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  },
});
