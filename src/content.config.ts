import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string().max(90),
    // The line under the headline. Also used as the meta description.
    standfirst: z.string().min(60).max(200),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    writer: z.enum(['vibrating-captain', 'dr-salamander', 'mister-blister', 'publisher']),
    pillar: z.enum(['now-playing', 'rewind', 'culture', 'explainers']),
    tags: z.array(z.string()).default([]),
    // Only the editor sets "approved". Anything else never reaches the live site.
    status: z.enum(['draft', 'in-review', 'approved']),
    keyword: z.string().optional(),
    hero: z.object({
      src: z.string(),
      alt: z.string().min(10),
      credit: z.string().optional(),
    }),
    sources: z
      .array(z.object({ title: z.string(), url: z.url() }))
      .min(1),
  }),
});

export const collections = { articles };
