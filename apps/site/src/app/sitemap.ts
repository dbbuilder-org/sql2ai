import type { MetadataRoute } from 'next';
import { modules } from '../components/marketing/modules-data';
import { getAllPosts } from '../lib/blog';

export const dynamic = 'force-static';

const base = 'https://sql2.ai';

// Indexable pages only. The draft legal pages (/privacy, /terms, /security) are noindex until approved.
const staticPaths = ['/', '/features/', '/pricing/', '/docs/', '/blog/', '/consulting/', '/contact/'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  return [
    ...staticPaths.map((path) => ({ url: `${base}${path}` })),
    ...modules.map((m) => ({ url: `${base}${m.href}` })),
    ...posts.map((post) => ({ url: `${base}/blog/${post.slug}/`, lastModified: post.date })),
  ];
}
