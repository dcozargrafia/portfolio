import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        summary: z.string().min(1),
        order: z.number().int().positive(),
        period: z.string().min(1),
        status: z.string().min(1),
        role: z.string().min(1),
        repoVisibility: z.enum(['public', 'private']),
        repoUrl: z.url().optional(),
        liveUrl: z.url().optional(),
        packageUrl: z.url().optional(),
        stack: z.array(z.string().min(1)).min(1),
        image: image().optional(),
        imageAlt: z.string().min(1).optional(),
        imageCaption: z.string().min(1).optional(),
        /** Shows the cozar tokens, drawn live, where other projects show a screenshot. */
        specimen: z.boolean().default(false),
        demo: z.enum(['box-classifier']).optional(),
        forkOf: z
          .object({
            name: z.string().min(1),
            author: z.string().min(1),
            url: z.url(),
          })
          .optional(),
        draft: z.boolean().default(false),
      })
      .superRefine((data, ctx) => {
        if (data.repoVisibility === 'private' && data.repoUrl) {
          ctx.addIssue({
            code: 'custom',
            path: ['repoUrl'],
            message: 'Un proyecto con repositorio privado no puede enlazar el código.',
          });
        }
        if (data.image && !data.imageAlt) {
          ctx.addIssue({
            code: 'custom',
            path: ['imageAlt'],
            message: 'Toda imagen debe incluir un texto alternativo (imageAlt).',
          });
        }
      }),
});

export const collections = { projects };
