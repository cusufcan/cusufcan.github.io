import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://cusufcan.github.io',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'tr'],
    routing: { prefixDefaultLocale: false },
  },
  prefetch: false,
  vite: { build: { assetsInlineLimit: 0 } },
});
