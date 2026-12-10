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
				// 記事の重さ。長さの上限を切り替える（mdpub-style の「重さ」、書かなければ standard）
				weight: z.enum(['light', 'standard']).optional(),
				// 連載の続きの記事で、前の回の slug を書く。記事ページに前の回と続きへのリンクが出る
				continues: z.string().optional(),
			}),
		}),
	}),
};
