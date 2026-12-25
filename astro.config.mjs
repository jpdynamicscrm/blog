import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { remarkAlert } from 'remark-github-blockquote-alert';
import { siteConfig } from './blog.config.mjs';
import {
  remarkFixRelativeAssets,
  rehypeEnhanceArticleHtml,
} from './src/lib/markdown-plugins.mjs';
import { articleAssetsIntegration } from './src/lib/article-assets-integration.mjs';

export default defineConfig({
  site: siteConfig.siteUrl,
  base: siteConfig.basePath,
  trailingSlash: 'always',
  integrations: [articleAssetsIntegration(siteConfig.basePath), sitemap()],
  markdown: {
    // unified() はハイライト設定を無視するため、markdown 直下で指定する
    syntaxHighlight: 'shiki',
    shikiConfig: {
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
      wrap: false,
    },
    processor: unified({
      remarkPlugins: [
        [remarkFixRelativeAssets, { basePath: siteConfig.basePath }],
        remarkAlert,
      ],
      rehypePlugins: [
        [rehypeEnhanceArticleHtml, { basePath: siteConfig.basePath }],
      ],
    }),
  },
});
