import type { APIRoute } from 'astro';
import {
  articleUrl,
  extractHeadingTexts,
  extractPlainText,
  formatDate,
  getAllPosts,
  normalizeCategories,
  normalizeTags,
} from '../lib/blog';

export const GET: APIRoute = async () => {
  const posts = await getAllPosts();
  const docs = posts.map((post) => ({
    title: post.data.title,
    url: articleUrl(post.id),
    date: formatDate(post.data.date),
    categories: normalizeCategories(post.data.categories).map((c) => c.join(' / ')),
    tags: normalizeTags(post.data.tags),
    headings: extractHeadingTexts(post.body),
    body: extractPlainText(post.body, 20000),
  }));

  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
