import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.pptm': 'application/vnd.ms-powerpoint.presentation.macroEnabled.12',
  '.pdf': 'application/pdf',
  '.webmanifest': 'application/manifest+json',
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function copyNonMarkdownRecursive(srcDir, destDir, excludeDirs = new Set()) {
  if (!fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (excludeDirs.has(entry.name)) continue;
      copyNonMarkdownRecursive(
        path.join(srcDir, entry.name),
        path.join(destDir, entry.name),
        excludeDirs
      );
    } else if (!entry.name.toLowerCase().endsWith('.md')) {
      fs.mkdirSync(destDir, { recursive: true });
      fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    }
  }
}

function safeResolve(baseDir, relPath) {
  const full = path.resolve(baseDir, relPath);
  const normalizedBase = path.resolve(baseDir) + path.sep;
  if (!full.startsWith(normalizedBase)) return null;
  return full;
}

/**
 * Serves article attachments (articles/**) and root static files (source/*)
 * directly in dev mode (zero-copy, instant updates) and copies them to dist/ on build.
 */
export function articleAssetsIntegration(basePath = '/blog') {
  const rootDir = process.cwd();
  const articlesDir = path.join(rootDir, 'articles');
  const sourceDir = path.join(rootDir, 'source');
  const normalizedBase = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;

  return {
    name: 'article-assets-integration',
    hooks: {
      'astro:server:setup': ({ server }) => {
        const middleware = (req, res, next) => {
          if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
            return next();
          }
          const rawPath = decodeURIComponent(req.url.split('?')[0]);
          let relPath = rawPath;
          if (relPath.startsWith(`${normalizedBase}/`)) {
            relPath = relPath.slice(normalizedBase.length + 1);
          } else if (relPath.startsWith('/')) {
            relPath = relPath.slice(1);
          }

          if (!relPath || relPath.endsWith('/') || relPath.toLowerCase().endsWith('.md')) {
            return next();
          }

          const candidates = [
            safeResolve(articlesDir, relPath),
            safeResolve(sourceDir, relPath),
          ];

          for (const candidate of candidates) {
            if (candidate && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              const ext = path.extname(candidate).toLowerCase();
              res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
              fs.createReadStream(candidate).pipe(res);
              return;
            }
          }
          next();
        };

        // Run before Astro's trailingSlash middleware so image/asset URLs are never redirected to /
        server.middlewares.stack.unshift({ route: '', handle: middleware });
      },
      'astro:build:done': ({ dir }) => {
        const outDir = fileURLToPath(dir);
        copyNonMarkdownRecursive(articlesDir, outDir);
        copyNonMarkdownRecursive(sourceDir, outDir, new Set(['_posts']));
        // Prevent GitHub Pages Jekyll processing from ignoring _astro/ assets
        fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
      },
    },
  };
}
