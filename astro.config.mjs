import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ccpsnetfish.8.229.33.187.nip.io',
  integrations: [sitemap()],
  build: {
    format: 'directory'
  }
});
