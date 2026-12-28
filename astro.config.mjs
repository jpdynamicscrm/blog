import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { remarkAlert } from 'remark-github-blockquote-alert';
import remarkBreaks from 'remark-breaks';
import { siteConfig } from './blog.config.mjs';
import rehypeRaw from 'rehype-raw';
import {
  remarkFixRelativeAssets,
  remarkIgnoreNewlineAroundBr,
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
        // 旧サイト (Hexo) と同じく、原稿の改行をそのまま改行として表示する
        remarkIgnoreNewlineAroundBr,
        remarkBreaks,
        // [!NOTE] 直後の改行を取り除けるように、remarkBreaks より後に実行する
        remarkAlert,
      ],
      rehypePlugins: [
        // Astro は HTML 直書き部分を独自プラグインより後で解析するため、先に解析する
        rehypeRaw,
        [rehypeEnhanceArticleHtml, { basePath: siteConfig.basePath }],
      ],
    }),
  },
});
