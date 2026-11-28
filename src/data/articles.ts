import { getCollection, type CollectionEntry } from 'astro:content';
import type { PillarId } from './site';

export type Article = CollectionEntry<'articles'>;

/** Published articles only: approved by the editor and dated today or earlier. Newest first. */
export async function getPublished(): Promise<Article[]> {
  const now = Date.now();
  const all = await getCollection(
    'articles',
    ({ data }) => data.status === 'approved' && data.pubDate.getTime() <= now,
  );
  return all.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export const articleUrl = (a: Article) => `/${a.data.pillar}/${a.id}/`;

export const byPillar = (list: Article[], pillar: PillarId) =>
  list.filter((a) => a.data.pillar === pillar);

export const slugifyTag = (tag: string) =>
  tag
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });

export const readingMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 230));
