import path from 'node:path';
import { visit } from 'unist-util-visit';

function normalizeBasePath(basePath = '/blog') {
  if (!basePath || basePath === '/') return '';
  return basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
}

/**
 * Strip the first top-level H1 heading (# ...) in the article body,
 * matching existing gulpfile.js behavior so titles are not duplicated.
 */
export function remarkStripFirstH1() {
  return (tree) => {
    let stripped = false;
    tree.children = tree.children.filter((node) => {
      if (!stripped && node.type === 'heading' && node.depth === 1) {
        stripped = true;
        return false;
      }
      return true;
    });
  };
}

function getArticleDirPrefix(vfile) {
  const filePath = vfile?.history?.[0] || vfile?.path || '';
  if (!filePath) return null;
  const normalized = filePath.replace(/\\/g, '/');
  const idx = normalized.lastIndexOf('/articles/');
  if (idx === -1) return null;
  const rel = normalized.slice(idx + '/articles/'.length);
  const dir = path.posix.dirname(rel);
  return dir === '.' ? '' : dir;
}

function rewriteRelativeUrl(url, areaDir, basePrefix) {
  if (!url || typeof url !== 'string') return url;
  if (/^(https?:|mailto:|tel:|#|\/|data:)/i.test(url)) return url;

  const cleaned = url.replace(/^\.\//, '');
  if (cleaned.endsWith('.md') || /\.md#/.test(cleaned)) {
    const [mdPart, hash] = cleaned.split('#');
    const resolved = path.posix.normalize(path.posix.join(areaDir, mdPart)).replace(/\.md$/i, '');
    return `${basePrefix}/${resolved}/${hash ? `#${hash}` : ''}`;
  }

  return `${basePrefix}/${areaDir ? `${areaDir}/` : ''}${cleaned}`;
}

/**
 * Rewrite relative image/attachment URLs (e.g. ./Canvas-app-delegation/img00.png)
 * and inline HTML <img src="./..."> to <basePath>/<area>/<slug>/img00.png.
 */
export function remarkFixRelativeAssets(options = {}) {
  const basePrefix = normalizeBasePath(options.basePath);
  return (tree, vfile) => {
    const areaDir = getArticleDirPrefix(vfile);
    if (areaDir === null) return;

    visit(tree, ['image', 'link'], (node) => {
      if (node.url) {
        node.url = rewriteRelativeUrl(node.url, areaDir, basePrefix);
      }
    });

    visit(tree, 'code', (node) => {
      if (node.lang) {
        const lower = node.lang.replace(/^\{|\}$/g, '').toLowerCase();
        node.lang = lower === 'powerfx' || lower === 'onselect' || lower === 'outputs' ? 'text' : lower;
      }
    });

    visit(tree, 'html', (node) => {
      if (!node.value) return;
      node.value = node.value.replace(
        /(<(?:img|a|source)\b[^>]*?\b(?:src|href)=["'])(\.\/[^"']+)(["'])/gi,
        (_, prefix, relUrl, suffix) => `${prefix}${rewriteRelativeUrl(relUrl, areaDir, basePrefix)}${suffix}`
      );
    });
  };
}

/**
 * Wrap tables in a horizontal scroll container so narrow viewports
 * or long tokens never crush the first column, and add lazy loading to images.
 */
export function rehypeEnhanceArticleHtml() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'img') {
        node.properties = node.properties || {};
        if (!node.properties.loading) {
          node.properties.loading = 'lazy';
        }
      }

      if (
        node.tagName === 'table' &&
        parent &&
        typeof index === 'number' &&
        !(parent.type === 'element' && parent.properties?.className?.includes('table-wrapper'))
      ) {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrapper'] },
          children: [node],
        };
      }
    });
  };
}
