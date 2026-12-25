import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const devotionals = defineCollection({
  loader: glob({ base: './src/content/devotionals', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    scripture: z.string(),
    summary: z.string(),
  }),
});

export const collections = { devotionals };
