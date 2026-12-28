import fs from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';

const imageDimensionCache = new Map();

function readHeaderBytes(filePath, maxBytes) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.allocUnsafe(maxBytes);
    const bytesRead = fs.readSync(fd, buf, 0, maxBytes, 0);
    return buf.subarray(0, bytesRead);
  } finally {
    fs.closeSync(fd);
  }
}

function parseJpegDimensions(buf) {
  let offset = 2;
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buf.length && buf[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= buf.length) return null;
    const marker = buf[offset];
    offset += 1;

    // Standalone markers without length
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      continue;
    }
    if (marker === 0xda) {
      // Start of Scan: frame header was not found before image data
      return null;
    }
    if (offset + 2 > buf.length) return null;
    const segmentLength = buf.readUInt16BE(offset);
    if (segmentLength < 2) return null;

    const isSof =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;

    if (isSof) {
      if (offset + 7 > buf.length) return null;
      const height = buf.readUInt16BE(offset + 3);
      const width = buf.readUInt16BE(offset + 5);
      return width > 0 && height > 0 ? { width, height } : null;
    }
    offset += segmentLength;
  }
  return null;
}

function parseImageDimensions(filePath) {
  const head = readHeaderBytes(filePath, 64);
  if (head.length < 10) return null;

  // PNG: 8-byte signature + IHDR width/height at offsets 16..23
  if (
    head.length >= 24 &&
    head[0] === 0x89 &&
    head[1] === 0x50 &&
    head[2] === 0x4e &&
    head[3] === 0x47 &&
    head[4] === 0x0d &&
    head[5] === 0x0a &&
    head[6] === 0x1a &&
    head[7] === 0x0a
  ) {
    const width = head.readUInt32BE(16);
    const height = head.readUInt32BE(20);
    return width > 0 && height > 0 ? { width, height } : null;
  }

  // GIF: GIF87a / GIF89a
  if (
    head[0] === 0x47 &&
    head[1] === 0x49 &&
    head[2] === 0x46 &&
    head[3] === 0x38 &&
    (head[4] === 0x37 || head[4] === 0x39) &&
    head[5] === 0x61
  ) {
    const width = head.readUInt16LE(6);
    const height = head.readUInt16LE(8);
    return width > 0 && height > 0 ? { width, height } : null;
  }

  // WebP: RIFF....WEBP
  if (
    head.length >= 30 &&
    head.toString('ascii', 0, 4) === 'RIFF' &&
    head.toString('ascii', 8, 12) === 'WEBP'
  ) {
    const chunk = head.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      const width = 1 + (head[24] | (head[25] << 8) | (head[26] << 16));
      const height = 1 + (head[27] | (head[28] << 8) | (head[29] << 16));
      return width > 0 && height > 0 ? { width, height } : null;
    }
    if (chunk === 'VP8 ' && head[23] === 0x9d && head[24] === 0x01 && head[25] === 0x2a) {
      const width = head.readUInt16LE(26) & 0x3fff;
      const height = head.readUInt16LE(28) & 0x3fff;
      return width > 0 && height > 0 ? { width, height } : null;
    }
    if (chunk === 'VP8L' && head[20] === 0x2f) {
      const bits = head.readUInt32LE(21);
      const width = (bits & 0x3fff) + 1;
      const height = ((bits >> 14) & 0x3fff) + 1;
      return width > 0 && height > 0 ? { width, height } : null;
    }
  }

  // JPEG: SOI 0xFF 0xD8
  if (head[0] === 0xff && head[1] === 0xd8) {
    const chunk = readHeaderBytes(filePath, 65536);
    const dims = parseJpegDimensions(chunk);
    if (dims) return dims;
    // Fallback if large EXIF/APP segments pushed SOF past 64 KB
    if (chunk.length === 65536) {
      return parseJpegDimensions(fs.readFileSync(filePath));
    }
  }

  return null;
}

function getImageDimensions(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return null;
    const cached = imageDimensionCache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return cached.dims;
    }
    const dims = parseImageDimensions(filePath);
    imageDimensionCache.set(filePath, { mtimeMs: stat.mtimeMs, dims });
    return dims;
  } catch {
    return null;
  }
}

function safeResolve(baseDir, relPath) {
  const full = path.resolve(baseDir, relPath);
  const normalizedBase = path.resolve(baseDir) + path.sep;
  if (!full.startsWith(normalizedBase)) return null;
  return full;
}

function resolveLocalImagePath(src, vfile, basePrefix, articlesDir, sourceDir) {
  if (!src || typeof src !== 'string') return null;
  if (/^(https?:|data:|\/\/)/i.test(src)) return null;

  let clean = src.split(/[?#]/)[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // Keep original string if malformed percent-encoding
  }

  if (basePrefix && clean.startsWith(`${basePrefix}/`)) {
    const rel = clean.slice(basePrefix.length + 1);
    for (const dir of [articlesDir, sourceDir]) {
      const candidate = safeResolve(dir, rel);
      if (candidate && fs.existsSync(candidate)) return candidate;
    }
  } else if (clean.startsWith('/')) {
    const rel = clean.slice(1);
    for (const dir of [articlesDir, sourceDir]) {
      const candidate = safeResolve(dir, rel);
      if (candidate && fs.existsSync(candidate)) return candidate;
    }
  } else {
    const filePath = vfile?.history?.[0] || vfile?.path || '';
    if (filePath) {
      const candidate = safeResolve(articlesDir, path.relative(articlesDir, path.resolve(path.dirname(filePath), clean)));
      if (candidate && fs.existsSync(candidate)) return candidate;
    }
  }

  return null;
}

function normalizeBasePath(basePath = '/blog') {
  if (!basePath || basePath === '/') return '';
  return basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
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
 * to <basePath>/<area>/<slug>/img00.png.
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
  };
}

/**
 * Ignore newlines adjacent to an inline <br> so that remark-breaks does not
 * turn "text<br>\n" into a double line break. Must run before remark-breaks.
 */
export function remarkIgnoreNewlineAroundBr() {
  return (tree) => {
    visit(tree, 'html', (node, index, parent) => {
      if (!parent || !/^<br\s*\/?>$/i.test(node.value)) return;
      const previous = parent.children[index - 1];
      const next = parent.children[index + 1];
      if (previous?.type === 'text') {
        previous.value = previous.value.replace(/\r?\n[ \t]*$/, '');
      }
      if (next?.type === 'text') {
        next.value = next.value.replace(/^[ \t]*\r?\n/, '');
      }
    });
  };
}

const MAX_CELL_MIN_WIDTH_EM = 8;

/** Estimate the longest line of a cell in em (full-width = 1, half-width = 0.55). */
function estimateTextWidth(cell) {
  const lines = [''];
  const collect = (node) => {
    if (node.type === 'text') lines[lines.length - 1] += node.value;
    else if (node.tagName === 'br') lines.push('');
    else node.children?.forEach(collect);
  };
  collect(cell);
  return Math.max(
    ...lines.map((line) =>
      [...line.trim()].reduce((sum, char) => sum + (char.charCodeAt(0) < 128 ? 0.55 : 1), 0)
    )
  );
}

/**
 * Japanese text can break between any characters, so narrow viewports squeeze
 * columns to one or two characters per line. Reserve a width based on the text length.
 * The first column already has a min-width in CSS.
 */
function reserveCellWidths(row) {
  const cells = row.children.filter((child) => child.tagName === 'td' || child.tagName === 'th');
  for (const cell of cells.slice(1)) {
    if (cell.tagName !== 'td') continue;
    const width = Math.min(estimateTextWidth(cell), MAX_CELL_MIN_WIDTH_EM);
    if (width <= 2) continue;
    // min-width on the cell itself is not reliable across browsers, so use a block child
    cell.children = [
      {
        type: 'element',
        tagName: 'div',
        properties: { style: `min-width:${Number(width.toFixed(2))}em` },
        children: cell.children,
      },
    ];
  }
}

/**
 * Wrap tables in a horizontal scroll container so narrow viewports
 * or long tokens never crush the first column, add lazy loading to images,
 * and populate intrinsic width/height attributes for local images to prevent
 * layout shifts during TOC anchor scrolling.
 */
export function rehypeEnhanceArticleHtml(options = {}) {
  const basePrefix = normalizeBasePath(options.basePath);
  const rootDir = process.cwd();
  const articlesDir = path.join(rootDir, 'articles');
  const sourceDir = path.join(rootDir, 'source');

  return (tree, vfile) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'img') {
        node.properties = node.properties || {};
        if (!node.properties.loading) {
          node.properties.loading = 'lazy';
        }
        if (!node.properties.width && !node.properties.height && node.properties.src) {
          const imgPath = resolveLocalImagePath(
            node.properties.src,
            vfile,
            basePrefix,
            articlesDir,
            sourceDir
          );
          const dims = imgPath ? getImageDimensions(imgPath) : null;
          if (dims) {
            node.properties.width = dims.width;
            node.properties.height = dims.height;
          }
        }
      }

      if (node.tagName === 'tr') {
        reserveCellWidths(node);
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
