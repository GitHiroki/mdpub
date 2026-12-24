/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { test as base, expect, type Page } from '@playwright/test';

// フォントは外部から読み込むので、つながらなくてもサイトの崩れとは見なさない
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

/** どのテストでも、ブラウザのコンソールにエラーが出たら失敗にする */
export const test = base.extend<{ consoleErrors: void }>({
	consoleErrors: [
		async ({ page }, use) => {
			const errors: string[] = [];
			page.on('pageerror', (error) => errors.push(error.message));
			page.on('console', (message) => {
				if (message.type() !== 'error') return;
				const { url } = message.location();
				if (URL.canParse(url) && FONT_HOSTS.includes(new URL(url).hostname)) return;
				errors.push(`${message.text()} (${url})`);
			});
			await use();
			expect(errors, 'コンソールにエラーが出ていないこと').toEqual([]);
		},
		{ auto: true },
	],
});

export { expect };

/** トップページを除く、公開される全記事の slug。記事を足すと自動でテストの対象になる */
export const articleSlugs = readdirSync('src/content/docs')
	.filter((file) => /\.mdx?$/.test(file) && file !== 'index.mdx')
	.filter((file) => !/^draft:\s*true\s*$/m.test(readFileSync(`src/content/docs/${file}`, 'utf8').split(/^---$/m)[1] ?? ''))
	.map((file) => file.replace(/\.mdx?$/, ''));

/** ページを開き、フォントと Mermaid の図が出そろうまで待つ */
export async function open(page: Page, path: string) {
	const response = await page.goto(path);
	expect(response?.status(), `${path} が 200 で開くこと`).toBe(200);
	await page.evaluate(() => document.fonts.ready);
	await waitForDiagrams(page);
}

/** Mermaid の図はブラウザ側で描かれ、描き終わると data-processed が付く */
export async function waitForDiagrams(page: Page) {
	await expect(page.locator('pre.mermaid:not([data-processed])')).toHaveCount(0);
}

export async function expectNoHorizontalScroll(page: Page) {
	const { content, screen } = await page.evaluate(() => ({
		content: document.documentElement.scrollWidth,
		screen: document.documentElement.clientWidth,
	}));
	expect(content, 'ページの幅が画面の幅を超えないこと').toBeLessThanOrEqual(screen);
}

export function backgroundColor(page: Page, selector: string) {
	return page
		.locator(selector)
		.first()
		.evaluate((element) => getComputedStyle(element).backgroundColor);
}
