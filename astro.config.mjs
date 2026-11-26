// @ts-check
import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const siteConfig = JSON.parse(
  fs.readFileSync(new URL('./src/config/site.config.json', import.meta.url), 'utf-8')
);

const site = process.env.SITE_URL || siteConfig.links.siteUrl;
const rawBase = process.env.BASE_PATH || siteConfig.links.basePath || '/';
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});
