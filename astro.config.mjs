import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const meta = {
  name: 'code-meta',
  pre(node) {
    const raw = this.options.meta?.__raw ?? '';
    if (/\blines\b/.test(raw)) node.properties['data-lines'] = 'true';
    const title = raw.match(/title="([^"]+)"/)?.[1];
    if (title) node.properties['data-title'] = title;
  },
};

export default defineConfig({
  site: 'https://underthehood.dev',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      transformers: [meta],
    },
  },
});
