import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { remarkAlert } from 'remark-github-blockquote-alert';
import {
  remarkStripFirstH1,
  remarkFixRelativeAssets,
  rehypeEnhanceArticleHtml,
} from './src/lib/markdown-plugins.mjs';
import { articleAssetsIntegration } from './src/lib/article-assets-integration.mjs';

export default defineConfig({
  site: 'https://jpdynamicscrm.github.io',
  base: '/blog',
  trailingSlash: 'always',
  integrations: [articleAssetsIntegration('/blog')],
  markdown: {
    processor: unified({
      syntaxHighlight: 'shiki',
      shikiConfig: {
        themes: {
          light: 'github-light',
          dark: 'github-dark',
        },
        wrap: false,
      },
      remarkPlugins: [remarkStripFirstH1, remarkFixRelativeAssets, remarkAlert],
      rehypePlugins: [rehypeEnhanceArticleHtml],
    }),
  },
});
