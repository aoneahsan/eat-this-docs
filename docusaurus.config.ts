import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { publisherGraph } from './src/data/publisher';
import noGlobalHighlighter from './plugins/no-global-highlighter';
import inOneLanguage from './plugins/in-one-language';
import productPages from './plugins/product-pages';
import reactApart from './plugins/react-apart';
import {lightCode} from './plugins/light-code';
import type site from './src/words/en/site.json';

const SITE = 'https://eatthis-docs.aoneahsan.com';
const APP = 'https://eatthis.aoneahsan.com';
/** The ten languages in the fleet's order (aoneahsan-cccs-translations); English has no prefix. */
const LANGS = {
  en: { label: 'English', htmlLang: 'en-GB' }, 'zh-Hans': { label: '简体中文' }, hi: { label: 'हिन्दी' }, es: { label: 'Español' }, ar: { label: 'العربية', direction: 'rtl' },
  fr: { label: 'Français' }, 'pt-BR': { label: 'Português (Brasil)' }, ru: { label: 'Русский' }, ja: { label: '日本語' }, ur: { label: 'اردو', direction: 'rtl' },
} as const;
/** Docusaurus reads this file once per language. A language joins the site when its words folder exists. */
const LANG = process.env.DOCUSAURUS_CURRENT_LOCALE ?? 'en';
const LOCALES = Object.keys(LANGS).filter((l) => existsSync(`src/words/${l}/site.json`));
const words = JSON.parse(readFileSync(`src/words/${LANG}/site.json`, 'utf8')) as typeof site;
const HERE = LANG === 'en' ? SITE : `${SITE}/${LANG}`;
const app = (path: string): string => (LANG === 'en' ? `${APP}${path}` : `${APP}/${LANG}${path === '/' ? '' : path}`);
const PLACES = [{ label: words.apps.places.web.name, href: app('/') }, { label: words.apps.places.android.name, href: 'https://play.google.com/store/apps/details?id=com.aoneahsan.eatthis' }, { label: words.nav.all, to: '/apps' }];

interface FeedItem { title: string; description: string; url: string; path: string; date: string }

/** Every guide page, newest change first: its title, description and the date git last changed it (truthful). */
function guideItems(): FeedItem[] {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.mdx?$/.test(e.name) ? [join(d, e.name)] : []));
  return walk('docs').filter((f) => !f.includes('search-consoles') && !f.endsWith('PACKAGES.md')).map((source) => {
    const translated = source.split(sep).join('/').replace(/^docs\//, `i18n/${LANG}/docusaurus-plugin-content-docs/current/`);
    const f = LANG !== 'en' && existsSync(translated) ? translated : source;
    const text = readFileSync(f, 'utf8');
    const fm = (k: string) => (text.match(new RegExp(`^${k}:\\s*['"]?(.*?)['"]?\\s*$`, 'm'))?.[1] ?? '');
    // URL slugs use '/', whatever separator the OS gave the walk (Windows builds wrote /guide/docs\x).
    const slug = source.split(sep).join('/').replace(/^docs\//, '').replace(/\.mdx?$/, '').replace(/\/index$/, '');
    let date = '';
    try { date = execSync(`git log -1 --format=%cI -- "${f}"`).toString().trim(); } catch { /* untracked file */ }
    return { title: fm('title'), description: fm('description'), url: `${HERE}/guide/${slug}/`, path: `/guide/${slug}/`, date: date || new Date().toISOString() };
  }).filter((i) => i.title).sort((a, b) => b.date.localeCompare(a.date));
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The /feed page and /feed.xml (RSS 2.0) every frontend ships, built from the guide itself. */
function feedPlugin({ generatedFilesDir, baseUrl }: LoadContext): Plugin {
  return {
    name: 'eatthis-guide-feed',
    loadContent: async () => guideItems(),
    async contentLoaded({ content, actions }) {
      const dataFile = await actions.createData('feed-items.json', JSON.stringify(content as FeedItem[]));
      // The route registry ships each module path in the client bundle; an absolute path would publish this
      // machine's folders and give every machine different chunk names, so pass it through the @generated alias.
      const items = `@generated/${relative(generatedFilesDir, dataFile).split(sep).join('/')}`;
      actions.addRoute({ path: `${baseUrl}feed`, component: '@site/src/components/FeedPage.tsx', modules: { items }, exact: true });
    },
    async postBuild({ outDir, content }) {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(words.guideName)}</title><link>${HERE}/</link><description>${esc(words.feed.rss)}</description><language>${LANG}</language>${(content as FeedItem[]).map((i) => `<item><title>${esc(i.title)}</title><link>${i.url}</link><guid>${i.url}</guid><description>${esc(i.description)}</description><pubDate>${new Date(i.date).toUTCString()}</pubDate></item>`).join('')}</channel></rss>\n`;
      writeFileSync(join(outDir, 'feed.xml'), xml);
    },
  };
}


// Page counting. The ID comes from a git-ignored `.env` (see `.env.example`); without one nothing is counted.
try {
  process.loadEnvFile('.env');
} catch {
  // no .env: the site builds without page counting
}
const gaMeasurementId = process.env.GA_MEASUREMENT_ID?.trim() ?? '';

const config: Config = {
  title: words.title,
  tagline: words.tagline,
  favicon: 'img/favicon.svg',
  url: 'https://eatthis-docs.aoneahsan.com',
  baseUrl: '/',
  organizationName: 'aoneahsan',
  projectName: 'eat-this-docs',
  deploymentBranch: 'gh-pages',
  // Every page is `<route>/index.html`: GitHub Pages then 301s `/x` to `/x/`. With `false` it wrote `x.html` and 404ed
  // every slashed address (eat-this-docs#1, SA-P26). plugins/seo-contract.mts fails the build if this goes back.
  trailingSlash: true,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  i18n: { defaultLocale: 'en', locales: LOCALES, localeConfigs: LANGS },
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  headTags: [
    // The publisher on every page (eat-this-docs#1 AEO): the owner and Zaions, with the profiles in
    // projects-finalization-record/ecosystem/owner-profile.json (the same list aoneahsan.com carries), the guide as a
    // WebSite, and the product it describes with its real plans (eat-this/src/lib/plans.ts, the app's /pricing).
    { tagName: 'script', attributes: { type: 'application/ld+json' }, innerHTML: JSON.stringify(publisherGraph(LANG === 'en' ? 'en-GB' : LANG)) },
    // The guide's RSS feed (feedPlugin below), named in every page's head so readers and crawlers find it.
    { tagName: 'link', attributes: { rel: 'alternate', type: 'application/rss+xml', title: words.guideName, href: `${HERE.slice(SITE.length)}/feed.xml` } },
  ],
  clientModules: ['./src/clientModules/pageCount.ts', './src/clientModules/quietPrefetch.ts', './src/clientModules/wholePageForLinks.ts'],
  plugins: [
    inOneLanguage,
    reactApart,
    noGlobalHighlighter, feedPlugin, productPages],
  customFields: { pageCount: { id: gaMeasurementId, sendsFirstView: true } },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: 'guide',
          sidebarPath: './sidebars.ts',
          // `exclude` replaces the plugin defaults, so they are restated. docs/search-consoles/ is the fleet's
          // fixed-path record of search-console work (fix-log.md) and docs/PACKAGES.md the package list, never pages.
          exclude: ['**/_*.{js,jsx,ts,tsx,md,mdx}', '**/_*/**', '**/*.test.{js,jsx,ts,tsx}', '**/__tests__/**', 'search-consoles/**', 'PACKAGES.md'],
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
        sitemap: {
          lastmod: 'date', changefreq: null, priority: null,
          // /feed/ is a plugin route with no file of its own: it changes when the newest guide page does.
          createSitemapItems: async ({ defaultCreateSitemapItems, ...rest }) => {
            const items = await defaultCreateSitemapItems(rest);
            const newest = guideItems()[0]?.date.slice(0, 10);
            const wordsDate = (file: string): string => execSync(`git log -1 --format=%cs -- "src/words/${LANG}/${file}"`).toString().trim() || new Date().toISOString().slice(0, 10);
            // A product's page changes with this language's words for the products; words not committed yet changed today.
            const productDate = (url: string): string | undefined => {
              return /\/ecosystem\/[^/]+\/$/.test(url) ? wordsDate('ecosystem.json') : undefined;
            };
            const dated = items.map((item) => { const lastmod = item.lastmod ?? productDate(item.url) ?? newest; return lastmod ? { ...item, lastmod } : item; });
            // The English sitemap is the one the search consoles hold: every page in every language, each naming the others.
            if (LANG !== 'en' || LOCALES.length < 2) return dated;
            const at = (l: string, url: string): string => (l === 'en' ? url : url.replace(SITE, `${SITE}/${l}`));
            return dated.flatMap((item) => {
              const links = [...LOCALES.map((l) => ({ lang: l, url: at(l, item.url) })), { lang: 'x-default', url: item.url }];
              return LOCALES.map((l) => ({ ...item, url: at(l, item.url), links }));
            });
          },
        },
      } satisfies Preset.Options,
    ],
  ],
  themeConfig: {
    // The product's own 1200 x 630 share card (eat-this/brand-kit/share-1200x630.svg), og:image and twitter:image of every page.
    image: 'img/eat-this-share-1200x630.png',
    metadata: [
      // Yandex Webmaster ownership (eat-this-docs#1 box 1): the same key the other docs sites carry.
      { name: 'yandex-verification', content: 'bfb02722189028cf' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: words.shareAlt },
    ],
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: 'Eat This',
      logo: { alt: '', src: 'img/logo.svg', width: 32, height: 32 },
      items: [
        { type: 'docSidebar', sidebarId: 'guide', position: 'left', label: words.nav.guide },
        { type: 'dropdown', label: words.nav.get, position: 'right', items: PLACES },
        ...(LOCALES.length > 1 ? [{ type: 'localeDropdown' as const, position: 'right' as const, className: 'pick-language' }] : []),
      ],
    },
    footer: {
      style: 'light',
      links: [
        { title: words.nav.get, items: PLACES },
        { title: words.nav.guide, items: [{ label: words.footer.start, to: '/guide/start' }, { label: words.footer.rank, to: '/guide/ranking' }, { label: words.footer.sources, to: '/guide/sources' }, { label: words.footer.developers, to: '/guide/developers' }, { label: words.footer.whiteLabel, to: '/guide/white-label/overview' }, { label: words.footer.changed, to: '/feed' }] },
        { title: words.footer.app, items: [{ label: words.footer.webApp, href: app('/') }, { label: words.footer.pricing, href: app('/pricing') }, { label: words.footer.get, href: app('/apps') }, { label: words.footer.more, to: '/ecosystem/' }, { label: words.footer.about, to: '/about-developer/' }, { label: words.footer.project, href: 'https://aoneahsan.com/projects/com.aoneahsan.eatthis' }, { label: words.footer.privacy, href: app('/privacy') }, { label: words.footer.terms, href: app('/terms') }, { label: words.footer.whiteLabelPricing, href: app('/white-label/pricing') }] },
      ],
      copyright: words.footer.copyright.replace('{{year}}', String(new Date().getFullYear())),
    },
    prism: { theme: lightCode, darkTheme: prismThemes.dracula },
  } satisfies Preset.ThemeConfig,
};

export default config;
