import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { TOPIC_SLUGS } from "./lib/topics";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    number: z.number().int().positive(),
    publishedAt: z.coerce.date(),
    author: z.string(),
    authorRole: z.string().default("Contributing editor"),
    disciplines: z.array(z.enum(TOPIC_SLUGS)).min(1),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
  }),
});

export const collections = { articles };
