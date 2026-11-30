import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const translated = z.object({ en: z.string().min(1), tr: z.string().min(1) });
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.yaml' }),
  schema: ({ image }) => z.object({
    name: z.string().min(1),
    order: z.number().int().nonnegative(),
    featured: z.boolean(),
    type: z.enum(['android', 'web', 'game', 'other']),
    frame: z.enum(['phone', 'browser', 'game']),
    palette: z.object({ primary: hex, surface: hex, onSurface: hex }),
    paletteDark: z.object({ primary: hex, surface: hex, onSurface: hex }).optional(),
    icon: image(),
    screens: z.array(z.object({
      src: image(),
      alt: translated,
      locale: z.enum(['en', 'tr']).optional(),
    })).min(1).optional(),
    summary: translated,
    highlight: translated,
    features: z.array(z.object({ title: translated, text: translated })).min(3).max(4),
    privacy: z.string().regex(/^\/[a-z0-9-]+\/privacy\.html$/).optional(),
    privacySummary: translated.optional(),
    demoTips: z.tuple([translated, translated, translated]).optional(),
    tech: z.array(z.string().min(1)),
    links: z.object({
      play: z.url().optional(),
      github: z.url().optional(),
      live: z.url().optional(),
    }),
    demo: z.string().min(1).optional(),
    shortName: z.string().min(1).optional(),
    tagline: translated.optional(),
    detailSummary: translated.optional(),
    version: z.string().min(1).optional(),
  }),
});

export const collections = { projects };
