/// <reference types="node" />
import { defineConfig } from '@playwright/test';

const PORT = 4321;

// 画面が崩れていないかを確かめる最低限のテスト（イシュー #76）
// 先に npm run build を済ませておく。公開サイトではなく dist を配信して確かめる
export default defineConfig({
	testDir: './tests/e2e',
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: 'list',
	use: {
		baseURL: `http://localhost:${PORT}`,
		browserName: 'chromium',
		colorScheme: 'light',
		trace: 'retain-on-failure',
	},
	projects: [
		{ name: 'pc', use: { viewport: { width: 1280, height: 800 } } },
		{ name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
	],
	webServer: {
		// npm run preview はビルドからやり直すので使わない
		command: `npx astro preview --port ${PORT}`,
		url: `http://localhost:${PORT}`,
		reuseExistingServer: !process.env.CI,
	},
});
