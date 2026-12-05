import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			// 記事ページの日付とタグの表示に使う（mdpub-write が付ける）
			extend: z.object({
				timestamp: z.coerce.date().optional(),
				tags: z.array(z.string()).optional(),
			}),
		}),
	}),
};
