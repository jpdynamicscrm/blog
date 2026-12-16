import { getCollection, type CollectionEntry } from 'astro:content';
import { siteConfig } from '../../blog.config.mjs';

export type ArticleEntry = CollectionEntry<'articles'>;

export { siteConfig };
export const SITE_URL = siteConfig.siteUrl;
export const SITE_BASE_PATH = siteConfig.basePath;
export const SITE_TITLE = siteConfig.title;
export const SITE_HEADER_TITLE = siteConfig.headerTitle || siteConfig.title;
export const SITE_SUBTITLE = siteConfig.subtitle;
export const SITE_TEAM_NAME = siteConfig.teamName;
export const DISCLAIMER = siteConfig.disclaimer;
export const GITHUB_REPO_URL = siteConfig.githubUrl;
export const GITHUB_BRANCH = siteConfig.githubBranch || 'master';
export const PORTAL_CONFIG = siteConfig.portal;
export const SEARCH_PLACEHOLDER = siteConfig.searchPlaceholder;
export const POSTS_PER_PAGE = siteConfig.postsPerPage;
export const ROOT_CATEGORY_ORDER: string[][] = siteConfig.categoryOrder;

export function url(path = ''): string {
  const base = (import.meta.env.BASE_URL || '/blog').replace(/\/$/, '');
  const clean = path.replace(/^\/+/, '');
  if (!clean) return `${base}/`;
  return `${base}/${clean}`;
}

export function articleUrl(id: string): string {
  return url(`${id}/`);
}

export function categoryUrl(segments: string[]): string {
  return url(`categories/${segments.map((s) => encodeURIComponent(s)).join('/')}/`);
}

export function tagUrl(tag: string): string {
  return url(`tags/${encodeURIComponent(tag)}/`);
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeTags(raw: string[] | string | undefined): string[] {
  if (!raw) return [];
  if (typeof raw === 'string') return [raw.trim()].filter(Boolean);
  return raw.map((t) => String(t).trim()).filter(Boolean);
}

/**
 * Normalize Hexo categories front matter into an array of hierarchical paths,
 * e.g. `[['Dataverse'], ['Power Apps', 'Model-driven app']]`.
 */
export function normalizeCategories(
  raw: Array<string | string[]> | string | undefined
): string[][] {
  if (!raw) return [];
  if (typeof raw === 'string') return [[raw.trim()]];
  return raw
    .map((entry) =>
      Array.isArray(entry)
        ? entry.map((s) => String(s).trim()).filter(Boolean)
        : [String(entry).trim()].filter(Boolean)
    )
    .filter((segs) => segs.length > 0);
}

export async function getAllPosts(): Promise<ArticleEntry[]> {
  const entries = await getCollection('articles');
  return entries.sort((a, b) => {
    const diff = b.data.date.getTime() - a.data.date.getTime();
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Extract plain-text excerpt from the Markdown body (preferring content before <!-- more -->).
 */
export function extractExcerpt(body: string | undefined, maxLength = 190): string {
  if (!body) return '';
  const withoutH1 = body.replace(/^# .*\r?\n+/m, '');
  const beforeMore = withoutH1.split(/<!--\s*more\s*-->/i)[0] ?? withoutH1;

  const plain = beforeMore
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^>\s*\[!(NOTE|IMPORTANT|WARNING|TIP|CAUTION)\]\s*/gim, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*+]\s+/gm, '・')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

/**
 * Return explicit front matter `description` if provided,
 * otherwise fall back to an auto-truncated plain-text excerpt.
 */
export function getArticleSummary(post: ArticleEntry, maxLength = 140): string {
  const desc = post.data.description?.trim();
  if (desc) return desc;
  return extractExcerpt(post.body, maxLength);
}

/**
 * Extract H2/H3 heading texts from Markdown body for higher search relevance.
 */
export function extractHeadingTexts(body: string | undefined): string[] {
  if (!body) return [];
  const noCode = body.replace(/```[\s\S]*?```/g, '');
  const matches = noCode.matchAll(/^#{2,3}\s+(.+)$/gm);
  const headings: string[] = [];
  for (const m of matches) {
    const clean = m[1]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[*_`~]/g, '')
      .trim();
    if (clean && clean !== '目次') {
      headings.push(clean);
    }
  }
  return headings;
}

/**
 * Extract clean searchable plain text for the client-side search index.
 */
export function extractPlainText(body: string | undefined, maxLength = 20000): string {
  if (!body) return '';
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^>\s*\[!(NOTE|IMPORTANT|WARNING|TIP|CAUTION)\]\s*/gim, '')
    .replace(/[#*_`~>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export interface CategoryNode {
  name: string;
  segments: string[];
  count: number;
  children: CategoryNode[];
}

export function buildCategoryTree(posts: ArticleEntry[]): CategoryNode[] {
  const counts = new Map<string, { segments: string[]; postIds: Set<string> }>();

  for (const post of posts) {
    const catPaths = normalizeCategories(post.data.categories);
    for (const segs of catPaths) {
      for (let i = 1; i <= segs.length; i++) {
        const sub = segs.slice(0, i);
        const key = sub.join(' / ');
        if (!counts.has(key)) {
          counts.set(key, { segments: sub, postIds: new Set() });
        }
        counts.get(key)!.postIds.add(post.id);
      }
    }
  }

  const orderIndex = new Map<string, number>();
  ROOT_CATEGORY_ORDER.forEach((segs, idx) => {
    orderIndex.set(segs.join(' / '), idx);
  });

  const roots = new Map<string, CategoryNode>();
  for (const [, info] of counts) {
    if (info.segments.length === 1) {
      roots.set(info.segments[0], {
        name: info.segments[0],
        segments: info.segments,
        count: info.postIds.size,
        children: [],
      });
    }
  }

  for (const [, info] of counts) {
    if (info.segments.length >= 2) {
      const parentName = info.segments[0];
      let parent = roots.get(parentName);
      if (!parent) {
        parent = { name: parentName, segments: [parentName], count: 0, children: [] };
        roots.set(parentName, parent);
      }
      if (info.segments.length === 2) {
        parent.children.push({
          name: info.segments[1],
          segments: info.segments,
          count: info.postIds.size,
          children: [],
        });
      }
    }
  }

  const sortNodes = (nodes: CategoryNode[]) =>
    nodes.sort((a, b) => {
      const ia = orderIndex.get(a.segments.join(' / ')) ?? 999;
      const ib = orderIndex.get(b.segments.join(' / ')) ?? 999;
      if (ia !== ib) return ia - ib;
      return a.name.localeCompare(b.name, 'ja');
    });

  const result = sortNodes(Array.from(roots.values()));
  for (const node of result) {
    sortNodes(node.children);
  }
  return result;
}

export function getAllCategoryPaths(posts: ArticleEntry[]): string[][] {
  const map = new Map<string, string[]>();
  for (const post of posts) {
    for (const segs of normalizeCategories(post.data.categories)) {
      for (let i = 1; i <= segs.length; i++) {
        const sub = segs.slice(0, i);
        map.set(sub.join('/'), sub);
      }
    }
  }
  return Array.from(map.values());
}

export function getRelatedPosts(
  current: ArticleEntry,
  allPosts: ArticleEntry[],
  limit = 3
): ArticleEntry[] {
  const currentCats = normalizeCategories(current.data.categories);
  const currentCatKeys = new Set(currentCats.flatMap((c) => [c[0], c.join('/')]));
  const currentTags = new Set(normalizeTags(current.data.tags));

  const scored = allPosts
    .filter((p) => p.id !== current.id)
    .map((p) => {
      let score = 0;
      const cats = normalizeCategories(p.data.categories);
      for (const c of cats) {
        if (currentCatKeys.has(c.join('/'))) score += 6;
        else if (currentCatKeys.has(c[0])) score += 3;
      }
      for (const t of normalizeTags(p.data.tags)) {
        if (currentTags.has(t)) score += 2;
      }
      return { post: p, score };
    })
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.post.data.date.getTime() - a.post.data.date.getTime()
    );

  return scored.slice(0, limit).map((item) => item.post);
}

export function getTagCounts(posts: ArticleEntry[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of normalizeTags(post.data.tags)) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'ja'));
}
