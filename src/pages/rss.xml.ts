import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, WRITERS } from '../data/site';
import { getPublished, articleUrl } from '../data/articles';

export async function GET(context: APIContext) {
  const articles = await getPublished();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site!,
    items: articles.slice(0, 50).map((a) => ({
      title: a.data.title,
      description: a.data.standfirst,
      pubDate: a.data.pubDate,
      link: articleUrl(a),
      author: `${SITE.email} (${WRITERS[a.data.writer].name})`,
      categories: a.data.tags,
    })),
    customData: '<language>en-gb</language>',
  });
}
