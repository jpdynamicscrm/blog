import type { APIRoute } from 'astro';
import {
  articleUrl,
  getAllPosts,
  getArticleSummary,
  SITE_SUBTITLE,
  SITE_TITLE,
  SITE_URL,
  url,
} from '../lib/blog';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() || SITE_URL).replace(/\/$/, '');
  const homeUrl = `${origin}${url('')}`;
  const selfUrl = `${origin}${url('atom.xml')}`;
  const posts = (await getAllPosts()).slice(0, 20);
  const updated = posts[0]?.data.date.toISOString() || new Date().toISOString();

  const entries = posts
    .map((post) => {
      const link = `${origin}${articleUrl(post.id)}`;
      const summary = getArticleSummary(post, 220);
      return `  <entry>
    <title>${escapeXml(post.data.title)}</title>
    <link href="${escapeXml(link)}"/>
    <id>${escapeXml(link)}</id>
    <published>${post.data.date.toISOString()}</published>
    <updated>${(post.data.updated || post.data.date).toISOString()}</updated>
    <summary>${escapeXml(summary)}</summary>
  </entry>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(SITE_TITLE)}</title>
  <subtitle>${escapeXml(SITE_SUBTITLE)}</subtitle>
  <link href="${escapeXml(selfUrl)}" rel="self"/>
  <link href="${escapeXml(homeUrl)}"/>
  <updated>${updated}</updated>
  <id>${escapeXml(homeUrl)}</id>
${entries}
</feed>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  });
};
