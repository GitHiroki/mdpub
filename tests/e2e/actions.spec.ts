import { backgroundColor, expect, open, test, waitForDiagrams } from './helpers';

test('トップのカードを押すと、その記事が開く', async ({ page }) => {
	await open(page, '/');
	const card = page.locator('.recent-docs__card').first();
	const href = await card.getAttribute('href');
	const title = await card.locator('.recent-docs__title').innerText();

	await card.click();
	await expect(page).toHaveURL(href!);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
});

test('検索で見つけた記事を開ける', async ({ page }) => {
	await open(page, '/');
	await page.getByRole('button', { name: '検索' }).click();
	const dialog = page.getByRole('dialog', { name: '検索' });
	await dialog.locator('input').fill('パスキー');

	await dialog.getByRole('link', { name: 'パスキーの仕組みを深掘る' }).first().click();
	await expect(page).toHaveURL('/passkey-deep-dive/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('パスキーの仕組みを深掘る');
});

test('テーマを切り替えると、背景と図の色が変わる', async ({ page, isMobile }) => {
	test.skip(isMobile, 'スマホではメニューの中にあるので、PC で確かめる');
	await open(page, '/passkey-deep-dive/');
	const select = page.locator('starlight-theme-select select').filter({ visible: true });

	const colors = async () => {
		await waitForDiagrams(page);
		return {
			background: await backgroundColor(page, 'body'),
			diagram: await page
				.locator('pre.mermaid svg rect.actor')
				.first()
				.evaluate((element) => getComputedStyle(element).fill),
		};
	};

	await select.selectOption('light');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
	const light = await colors();

	await select.selectOption('dark');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	const dark = await colors();

	expect(dark.background, '背景の色が変わること').not.toBe(light.background);
	expect(dark.diagram, '図の色が変わること').not.toBe(light.diagram);
});

test('スマホのメニューを開くと、記事の一覧が出る', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'メニューのボタンはスマホの幅でだけ出る');
	await open(page, '/passkey-deep-dive/');
	const link = page.locator('#starlight__sidebar').getByRole('link', { name: 'パスキーの仕組みを深掘る' });
	await expect(link).toBeHidden();

	await page.getByRole('button', { name: 'メニュー' }).click();
	await expect(link).toBeVisible();
});
