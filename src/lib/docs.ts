import { getCollection, type CollectionEntry } from 'astro:content';

export type Doc = CollectionEntry<'docs'>;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function docHref(doc: Doc): string {
	return `${base}/${doc.id}/`;
}

/** frontmatter の timestamp（YYYY-MM-DD）を 2026.12.05 の形で返す */
export function formatDate(date: Date): string {
	const y = date.getUTCFullYear();
	const m = String(date.getUTCMonth() + 1).padStart(2, '0');
	const d = String(date.getUTCDate()).padStart(2, '0');
	return `${y}.${m}.${d}`;
}

export function isoDate(date: Date): string {
	return date.toISOString().slice(0, 10);
}

/** トップページ以外の記事を、新しい日付順で返す。日付の無い記事は後ろにタイトル順で並べる。 */
export async function getArticles(): Promise<Doc[]> {
	const docs = await getCollection('docs', (entry) => entry.id !== 'index' && !entry.data.draft);
	return docs.sort((a, b) => {
		const ta = a.data.timestamp?.getTime();
		const tb = b.data.timestamp?.getTime();
		if (ta !== undefined && tb !== undefined && ta !== tb) return tb - ta;
		if (ta !== undefined && tb === undefined) return -1;
		if (ta === undefined && tb !== undefined) return 1;
		return a.data.title.localeCompare(b.data.title, 'ja');
	});
}
