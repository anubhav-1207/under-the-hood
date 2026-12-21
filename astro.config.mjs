import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

const meta = {
  name: 'code-meta',
  pre(node) {
    const raw = this.options.meta?.__raw ?? '';
    const title = raw.match(/title="([^"]+)"/)?.[1];
    if (title) node.properties['data-title'] = title;
  },
};

export default defineConfig({
  site: 'https://underthehood.dev',
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: false,
      transformers: [meta],
    },
  },
});
