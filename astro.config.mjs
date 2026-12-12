import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://protokol.avturas.com',
  base: '/',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [react(), mdx()],
});
