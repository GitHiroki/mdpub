import type { Page } from '@playwright/test';
import { articleSlugs, backgroundColor, expect, expectNoHorizontalScroll, open, test } from './helpers';

// 代表の記事は URL を決め打ちにしている。消したり改名したりしたら、ここも直す

/** 画像の自動比較はせず、大きな更新のときに人が見比べるために残す */
async function saveScreenshot(page: Page, name: string) {
	await page.screenshot({ path: `test-results/screenshots/${test.info().project.name}/${name}.png`, fullPage: true });
}

test.describe('全記事が崩れずに開く', () => {
	for (const slug of articleSlugs) {
		test(`/${slug}/`, async ({ page }) => {
			await open(page, `/${slug}/`);
			await expect(page.locator('.article-title')).toBeVisible();
			await expectNoHorizontalScroll(page);
		});
	}
});

test.describe('代表の画面に必要な要素が出る', () => {
	test('トップ', async ({ page }) => {
		await open(page, '/');
		await expect(page.getByText('学習メモ置き場', { exact: true })).toBeVisible();
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

		const cards = page.locator('.recent-docs__card');
		expect(await cards.count(), '新着のカードが 3 枚以上あること').toBeGreaterThanOrEqual(3);
		for (const card of await cards.all()) await expect(card).toBeVisible();

		const links = page.locator('.all-docs__link');
		for (const link of await links.all()) await expect(link).toBeVisible();
		const hrefs = await links.evaluateAll((elements) => elements.map((element) => element.getAttribute('href')));
		expect(hrefs.sort(), 'すべてのメモに全記事が並ぶこと').toEqual(articleSlugs.map((slug) => `/${slug}/`).sort());

		await expectNoHorizontalScroll(page);
		await saveScreenshot(page, 'top');
	});

	test('表と図のある記事', async ({ page }) => {
		await open(page, '/passkey-deep-dive/');
		await expect(page.locator('.article-meta time')).toBeVisible();
		await expect(page.locator('.article-meta__tag').first()).toBeVisible();
		await expect(page.getByRole('heading', { level: 1, name: 'パスキーの仕組みを深掘る' })).toBeVisible();
		await expect(page.locator('.sl-markdown-content table').first()).toBeVisible();
		await expect(page.locator('pre.mermaid svg')).toBeVisible();
		await saveScreenshot(page, 'table-and-diagram');
	});

	test('コードと SVG のある記事', async ({ page }) => {
		await open(page, '/cloudflare-workers-architecture/');
		await expect(page.locator('.expressive-code pre').first()).toBeVisible();
		await expect(page.locator('.sl-markdown-content svg[role="img"]').first()).toBeVisible();
		await saveScreenshot(page, 'code-and-svg');
	});

	test('「一言でいうと」のある記事', async ({ page }) => {
		await open(page, '/nobody-does-work/');
		await expect(page.getByRole('heading', { name: '一言でいうと' })).toBeVisible();

		const wrapper = '.sl-heading-wrapper:has(> h2[id="一言でいうと"])';
		await expect(page.locator(`${wrapper} + p`)).toBeVisible();
		const heading = await backgroundColor(page, wrapper);
		expect(await backgroundColor(page, `${wrapper} + p`), '見出しと段落が同じ背景の枠に入ること').toBe(heading);
		expect(heading, '枠の背景が透明ではないこと').not.toBe('rgba(0, 0, 0, 0)');
		expect(heading, '枠の背景がページの背景と違うこと').not.toBe(await backgroundColor(page, 'body'));
		await saveScreenshot(page, 'lead-box');
	});
});
