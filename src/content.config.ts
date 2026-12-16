import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './articles',
    // Preserve exact filename casing & folder path to keep 100% URL compatibility
    generateId: ({ entry }) => entry.replace(/\.md$/i, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.union([z.array(z.string()), z.string()]).optional().default([]),
    categories: z
      .union([
        z.array(z.union([z.string(), z.array(z.string())])),
        z.string(),
      ])
      .optional()
      .default([]),
    toc: z
      .union([
        z.boolean(),
        z.object({
          enabled: z.boolean().optional(),
          min_depth: z.number().optional(),
          max_depth: z.number().optional(),
          list_number: z.boolean().optional(),
        }),
      ])
      .optional()
      .default(true),
    disableDisclaimer: z.boolean().optional().default(false),
  }),
});

export const collections = { articles };
