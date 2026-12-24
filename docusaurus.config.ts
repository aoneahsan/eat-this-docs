import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { OTHER_PLATFORMS } from './src/data/platforms';
import { PUBLISHER_GRAPH } from './src/data/publisher';
import noGlobalHighlighter from './plugins/no-global-highlighter';
import productPages from './plugins/product-pages';
import reactApart from './plugins/react-apart';
import {lightCode} from './plugins/light-code';

const SITE = 'https://eatthis-docs.aoneahsan.com';
interface FeedItem { title: string; description: string; url: string; date: string }

/** Every guide page, newest change first: its title, description and the date git last changed it (truthful). */
function guideItems(): FeedItem[] {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.mdx?$/.test(e.name) ? [join(d, e.name)] : []));
  return walk('docs').map((f) => {
    const text = readFileSync(f, 'utf8');
    const fm = (k: string) => (text.match(new RegExp(`^${k}:\\s*['"]?(.*?)['"]?\\s*$`, 'm'))?.[1] ?? '');
    // URL slugs use '/', whatever separator the OS gave the walk (Windows builds wrote /guide/docs\x).
    const slug = f.split(sep).join('/').replace(/^docs\//, '').replace(/\.mdx?$/, '').replace(/\/index$/, '');
    let date = '';
    try { date = execSync(`git log -1 --format=%cI -- "${f}"`).toString().trim(); } catch { /* untracked file */ }
    return { title: fm('title'), description: fm('description'), url: `${SITE}/guide/${slug}/`, date: date || new Date().toISOString() };
  }).filter((i) => i.title).sort((a, b) => b.date.localeCompare(a.date));
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The /feed page and /feed.xml (RSS 2.0) every frontend ships, built from the guide itself. */
function feedPlugin({ generatedFilesDir }: LoadContext): Plugin {
  return {
    name: 'eatthis-guide-feed',
    loadContent: async () => guideItems(),
    async contentLoaded({ content, actions }) {
      const dataFile = await actions.createData('feed-items.json', JSON.stringify(content as FeedItem[]));
      // The route registry ships each module path in the client bundle; an absolute path would publish this
      // machine's folders and give every machine different chunk names, so pass it through the @generated alias.
      const items = `@generated/${relative(generatedFilesDir, dataFile).split(sep).join('/')}`;
      actions.addRoute({ path: '/feed', component: '@site/src/components/FeedPage.tsx', modules: { items }, exact: true });
    },
    async postBuild({ outDir, content }) {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Eat This guide</title><link>${SITE}/</link><description>How Eat This works: ways in, ranking, sources, Mother &amp; baby, accounts and plans.</description>${(content as FeedItem[]).map((i) => `<item><title>${esc(i.title)}</title><link>${i.url}</link><guid>${i.url}</guid><description>${esc(i.description)}</description><pubDate>${new Date(i.date).toUTCString()}</pubDate></item>`).join('')}</channel></rss>\n`;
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
  title: 'Eat This docs',
  tagline: 'How Eat This picks foods, where every number comes from, and how to use it.',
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
  i18n: { defaultLocale: 'en-GB', locales: ['en-GB'] },
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  headTags: [
    // The publisher on every page (eat-this-docs#1 AEO): the owner and Zaions, with the profiles in
    // projects-finalization-record/ecosystem/owner-profile.json (the same list aoneahsan.com carries), the guide as a
    // WebSite, and the product it describes with its real plans (eat-this/src/lib/plans.ts, the app's /pricing).
    { tagName: 'script', attributes: { type: 'application/ld+json' }, innerHTML: JSON.stringify(PUBLISHER_GRAPH) },
    // The guide's RSS feed (feedPlugin below), named in every page's head so readers and crawlers find it.
    { tagName: 'link', attributes: { rel: 'alternate', type: 'application/rss+xml', title: 'Eat This guide', href: '/feed.xml' } },
  ],
  clientModules: ['./src/clientModules/pageCount.ts', './src/clientModules/quietPrefetch.ts', './src/clientModules/wholePageForLinks.ts'],
  plugins: [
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
          // fixed-path record of search-console work (fix-log.md), never a page.
          exclude: ['**/_*.{js,jsx,ts,tsx,md,mdx}', '**/_*/**', '**/*.test.{js,jsx,ts,tsx}', '**/__tests__/**', 'search-consoles/**'],
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
        sitemap: {
          lastmod: 'date', changefreq: null, priority: null,
          // /feed/ is a plugin route with no file of its own: it changes when the newest guide page does.
          createSitemapItems: async ({ defaultCreateSitemapItems, ...rest }) => {
            const items = await defaultCreateSitemapItems(rest);
            const newest = guideItems()[0]?.date.slice(0, 10);
            // A product's page changes with its own words file; one not committed yet changed today.
            const productDate = (url: string): string | undefined => {
              const id = /\/ecosystem\/([^/]+)\/$/.exec(url)?.[1];
              return id && (execSync(`git log -1 --format=%cs -- "src/content/ecosystem/${id}.json"`).toString().trim() || new Date().toISOString().slice(0, 10));
            };
            return items.map((item) => { const lastmod = item.lastmod ?? productDate(item.url) ?? newest; return lastmod ? { ...item, lastmod } : item; });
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
      { property: 'og:image:alt', content: 'Eat This, and here’s why: three food cards for protein, the best, the best cheap one and the one worth paying more for, each with grams per serving.' },
    ],
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: 'Eat This',
      logo: { alt: 'Eat This', src: 'img/logo.svg', width: 32, height: 32 },
      items: [
        { type: 'docSidebar', sidebarId: 'guide', position: 'left', label: 'Guide' },
        {
          type: 'dropdown',
          label: 'Get Eat This',
          position: 'right',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({ label: platform.name, href: platform.href })),
            { label: 'All apps', to: '/apps' },
          ],
        },
      ],
    },
    footer: {
      style: 'light',
      links: [
        { title: 'Get Eat This', items: [...OTHER_PLATFORMS.map((platform) => ({ label: platform.name, href: platform.href })), { label: 'All apps', to: '/apps' }] },
        { title: 'Guide', items: [{ label: 'Start here', to: '/guide/start' }, { label: 'How we rank', to: '/guide/ranking' }, { label: 'Sources', to: '/guide/sources' }, { label: 'Developers', to: '/guide/developers' }, { label: 'White-label', to: '/guide/white-label/overview' }, { label: "What's changed", to: '/feed' }] },
        { title: 'App', items: [{ label: 'Eat This web app', href: 'https://eatthis.aoneahsan.com/' }, { label: 'Pricing', href: 'https://eatthis.aoneahsan.com/pricing' }, { label: 'Get Eat This', href: 'https://eatthis.aoneahsan.com/apps' }, { label: 'More from Zaions', to: '/ecosystem/' }, { label: 'About the developer', to: '/about-developer/' }, { label: 'The Eat This project page', href: 'https://aoneahsan.com/projects/com.aoneahsan.eatthis' }, { label: 'Privacy', href: 'https://eatthis.aoneahsan.com/privacy' }, { label: 'Terms', href: 'https://eatthis.aoneahsan.com/terms' }, { label: 'White-label pricing', href: 'https://eatthis.aoneahsan.com/white-label/pricing' }] },
      ],
      copyright: `Eat This — developed with love by the Zaions team · © ${new Date().getFullYear()} Eat This. A suggestion, not a diagnosis.`,
    },
    prism: { theme: lightCode, darkTheme: prismThemes.dracula },
  } satisfies Preset.ThemeConfig,
};

export default config;
