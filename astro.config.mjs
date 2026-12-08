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
        theme: 'github-light',
        wrap: false,
      },
      remarkPlugins: [remarkStripFirstH1, remarkFixRelativeAssets, remarkAlert],
      rehypePlugins: [rehypeEnhanceArticleHtml],
    }),
  },
});
