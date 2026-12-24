// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';
import remarkBreaks from 'remark-breaks';

// import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
    // 公開 URL。サイトマップや canonical の絶対 URL に使われる
    site: 'https://mdpub.dassimen.dev',

    markdown: {
        // 段落内の改行をそのまま <br> として表示する
        remarkPlugins: [remarkBreaks],
    },

    integrations: [
        // Starlight より前に置く必要がある
        mermaid({
            // Starlight の data-theme に追従してライト/ダークを切り替える
            autoTheme: true,
        }),
        starlight({
            title: 'mdpub', pagefind: false,
            // 「目次」「検索」など Starlight の UI を日本語にする（URL は変わらない）
            defaultLocale: 'root',
            locales: {
                root: { label: '日本語', lang: 'ja' },
            },
            logo: { src: './src/assets/mdpub-icon.svg' },
            favicon: '/favicon.svg',
            customCss: ['./src/styles/custom.css'],
            social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/GitHiroki/mdpub' }],
            components: {
                // 記事ページのタイトル上に日付とタグを出す。トップページの見出しもここで描く
                PageTitle: './src/components/PageTitle.astro',
            },
            head: [
                {
                    tag: 'meta',
                    attrs: { name: 'robots', content: 'noindex, nofollow' },
                },
                // 本文は Noto Sans JP、見出しは Noto Serif JP
                { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
                {
                    tag: 'link',
                    attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true },
                },
                {
                    tag: 'link',
                    attrs: {
                        rel: 'stylesheet',
                        href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@600;700&display=swap',
                    },
                },
            ],
        }),
    ],

    //   adapter: cloudflare(),
});
