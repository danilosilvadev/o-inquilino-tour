import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { WORDS } from './src/words.js';

const SITE = 'https://danilosilvadev.github.io/o-inquilino-tour/';

// index.html is the one page. /en/ and /es/ are the same page with its own
// title, description and link preview, so a shared link speaks its language.
const tongues = {
  name: 'tongues',
  transformIndexHtml: {
    order: 'pre',
    handler(_, { path }) {
      const lang = path.match(/^\/(en|es)\//)?.[1] ?? 'pt', w = WORDS[lang];
      const say = {
        ...w, lang, url: SITE + w.path, image: `${SITE}preview-${lang}.jpg`, root: lang === 'pt' ? './' : '../',
        alternates: Object.values(WORDS).map((x) => `<link rel="alternate" hreflang="${x.html}" href="${SITE}${x.path}" />`).join('\n  '),
      };
      return readFileSync('index.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => say[k]);
    },
  },
};

export default defineConfig({
  base: './',
  plugins: [tongues],
  server: { port: 5180, host: '127.0.0.1' },
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input: ['index.html', 'en/index.html', 'es/index.html'] } },
});
