// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://ambalong.dev',
  integrations: [sitemap()],

  vite: {
    plugins: [tailwindcss()],
    build: {
      // Keep scripts in their own files so the CSP in public/_headers can
      // allow scripts by origin instead of 'unsafe-inline'.
      assetsInlineLimit: 0,
    },
    resolve: {
      alias: {
        '@': new URL('./src', import.meta.url).pathname,
      },
    },
  },

  markdown: {
    shikiConfig: {
      theme: 'vesper',
    },
  }
});