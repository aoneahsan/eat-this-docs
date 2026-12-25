/**
 * The build-output SEO contract (eat-this-docs#1; SA-P20, P26, P29, P30, P31): the build fails instead of a search
 * console finding it a month later. `yarn build` runs it last (`yarn seo:contract`), on the files GitHub Pages will
 * serve. A separate step, because Docusaurus runs plugins' `postBuild` hooks concurrently.
 *
 * - `trailingSlash: true` and `onBrokenLinks: 'throw'`: every page is `<route>/index.html`, so GitHub Pages 301s `/x`
 *   to `/x/` and never 404s the slashed form (SA-P26).
 * - Every page: one `<title>`, one description, one self-canonical in the slashed form, no `noindex` (owner law,
 *   2026-11-27), the 1200 x 630 share card, and every JSON-LD block parses with the publisher @graph in it (SA-P20/P30).
 * - The home page carries the Yandex ownership meta (eat-this-docs#1 box 1).
 * - Every `sitemap.xml` URL is slashed, exists in the output, and is linked from at least two other pages.
 * - Every redirect stub the site keeps (`REDIRECTS`) exists and lands on a page that exists (SA-P31).
 * - The home meets the docs-home standard and every page carries "More from Zaions", every word visible
 *   (projects-finalization-record#2, owner rule 2026-12-18: no crawler-only content).
 */
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const SITE = 'https://eatthis-docs.aoneahsan.com';
/** The language folders of the output (`ar/`, …); English is the root. */
const languageOf = (file: string): string => /^(zh-Hans|hi|es|ar|fr|pt-BR|ru|ja|ur)\//.exec(file)?.[1] ?? '';
const isExcepted = (file: string): boolean => /(?:^|\/)404\.html$/.test(file);
/** Eat This on the builder's portfolio, linked do-follow from the footer of every page. */
const PROJECT_PAGE_URL = 'https://aoneahsan.com/projects/com.aoneahsan.eatthis';
/** Old addresses kept as static redirect pages in `static/` (from → to). */
export const REDIRECTS: ReadonlyArray<readonly [string, string]> = [['/docs/developers/', '/guide/developers/']];

const count = (html: string, pattern: RegExp): number => html.match(pattern)?.length ?? 0;
const isRedirectPage = (html: string): boolean => /http-equiv=["']?refresh/i.test(html);
const servedFile = (outDir: string, route: string): string => path.join(outDir, route.replace(/^\/|\/$/g, ''), 'index.html');

const SVG = new Set(['svg', 'path', 'g', 'circle', 'rect', 'use', 'line', 'polyline', 'polygon', 'symbol']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const HIDING = /(?:^|\s)(?:hidden|inert)(?:[\s=/]|$)|aria-hidden=["']?true|style=["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden)/i;

/**
 * No crawler-only words (owner rule 2026-12-18): the page's `<main>` may not sit inside, or wrap words in, a
 * `<noscript>`, `<template>`, `hidden`, `inert`, `aria-hidden="true"` or inline `display: none` container.
 *
 * @param html - a built page
 * @returns one line per hiding container found
 */
export function hiddenWordProblems(html: string): string[] {
  const at = html.search(/<main[\s>]/);
  if (at < 0) return [];
  const stack: {name: string; attrs: string}[] = [];
  const before = html.slice(0, at).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  for (const [, close, raw = '', attrs = ''] of before.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    const name = raw.toLowerCase();
    if (close) { const i = stack.map((o) => o.name).lastIndexOf(name); if (i >= 0) stack.length = i; }
    else if (!VOID.has(name) && !attrs.trim().endsWith('/')) stack.push({name, attrs});
  }
  const hides = (name: string, attrs: string): boolean => name === 'noscript' || name === 'template' || HIDING.test(attrs);
  const problems = stack.filter((o) => hides(o.name, o.attrs)).map((o) => `main sits inside <${o.name}${o.attrs}>`);
  const end = html.indexOf('</main>', at);
  for (const [, slash, raw = '', attrs = ''] of html.slice(at, end < 0 ? undefined : end).matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    // Icons carry no words, so an aria-hidden <svg> is fine.
    if (!slash && !SVG.has(raw.toLowerCase()) && hides(raw.toLowerCase(), attrs)) problems.push(`main wraps words in <${raw}${attrs}>`);
  }
  return problems;
}

/** Visible words of an element's HTML: tags, scripts, styles and svg out. */
const words = (html: string): number => html.replace(/<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter(Boolean).length;
const OWN_HOST = /(^|\.)(aoneahsan\.com|zaions\.com|trizlink\.com|lifewellapp\.com|playrentparty\.com|nativeupdate\.com|emporacommerce\.com)$|^(www\.npmjs\.com|github\.com)$/;

function htmlFiles(dir: string, base = dir): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full, base);
    return entry.name.endsWith('.html') ? [path.relative(base, full).split(path.sep).join('/')] : [];
  });
}

/**
 * Checks one built page against the contract.
 *
 * @param html - the page's HTML
 * @param file - its path relative to the output folder
 * @returns the problems found, empty when the page passes
 */
export function pageProblems(html: string, file: string): string[] {
  if (isExcepted(file) || isRedirectPage(html)) return [];
  const problems: string[] = [];
  if (!file.endsWith('index.html')) problems.push('a page outside <route>/index.html is a 404 for its slashed address');
  const canonicals = [...html.matchAll(/<link[^>]+rel=["']?canonical["']?[^>]*>/g)];
  const href = /href=["']?([^"'\s>]+)/.exec(canonicals[0]?.[0] ?? '')?.[1] ?? '';
  if (count(html, /<title[\s>]/g) !== 1) problems.push(`${count(html, /<title[\s>]/g)} <title> tags`);
  if (count(html, /<meta[^>]+name=["']?description["']?[\s>/]/g) !== 1) problems.push('meta description count is not 1');
  if (canonicals.length !== 1) problems.push(`${canonicals.length} canonicals`);
  else if (!href.startsWith(SITE) || !href.endsWith('/')) problems.push(`canonical ${href} is not on ${SITE} in the slashed form`);
  if (/<meta[^>]+name=["']?robots["']?[^>]+noindex/i.test(html)) problems.push('noindex on a public page');
  if (!/<meta[^>]+property=["']?og:image["']?[^>]+content=["']?https:\/\/eatthis-docs\.aoneahsan\.com(?:\/[\w-]+)?\/img\/eat-this-share-1200x630\.png/.test(html)) problems.push('no share card og:image');
  const types: string[] = [];
  for (const [, json = ''] of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const parsed = JSON.parse(json) as {'@graph'?: {'@type': string; '@id'?: string; offers?: unknown[]}[]};
      for (const node of parsed['@graph'] ?? []) types.push(`${node['@type']}${node['@id'] ? ` ${node['@id']}` : ''}${node.offers ? ` offers:${node.offers.length}` : ''}`);
      if (/SearchAction/.test(json)) problems.push('a SearchAction (the site has no search-by-URL route)');
    } catch {
      problems.push('a JSON-LD block does not parse');
    }
  }
  for (const need of ['Person https://aoneahsan.com/#person', 'Organization https://zaions.com/#organization', `WebSite ${SITE}/#website`, 'SoftwareApplication https://eatthis.aoneahsan.com/#app offers:3']) {
    if (!types.includes(need)) problems.push(`publisher @graph lacks ${need}`);
  }
  // Search-audit "raise indexing odds", part 3: every page links the aoneahsan.com project page, followed.
  const projectLink = [...html.matchAll(/<a\s[^>]*>/g)].map(([anchor]) => anchor).find((anchor) => anchor.includes(`href="${PROJECT_PAGE_URL}"`) || anchor.includes(`href=${PROJECT_PAGE_URL}`));
  if (!projectLink) problems.push('no link to the Eat This project page');
  else if (/rel=["']?[^"'>]*(?:nofollow|ugc|sponsored)/.test(projectLink)) problems.push('the Eat This project page link is not followed');
  return problems.map((problem) => `${file}: ${problem}`);
}

/**
 * Checks the whole output folder.
 *
 * @param outDir - the build folder
 * @param config - the text of docusaurus.config.ts
 * @returns the problems found
 */
export function siteProblems(outDir: string, config: string): string[] {
  const problems: string[] = [];
  if (!/^\s*trailingSlash: true,/m.test(config)) problems.push('trailingSlash must be true: GitHub Pages 404s the slashed form otherwise');
  if (!/^\s*onBrokenLinks: 'throw',/m.test(config)) problems.push("onBrokenLinks must be 'throw'");
  const files = htmlFiles(outDir);
  const pages = new Map(files.map((file) => [file, readFileSync(path.join(outDir, file), 'utf8')]));
  for (const [file, html] of pages) problems.push(...pageProblems(html, file));
  if (!/<meta[^>]+name=["']?yandex-verification["']?[^>]+content=["']?bfb02722189028cf/.test(pages.get('index.html') ?? '')) problems.push('index.html: no yandex-verification meta');

  const inbound = new Map<string, Set<string>>();
  for (const [file, html] of pages) {
    const from = `/${file.replace(/index\.html$/, '')}`;
    for (const [, href = ''] of html.matchAll(/<a[^>]+href=["']((?:https:\/\/eatthis-docs\.aoneahsan\.com)?\/[^"'#?]*)/g)) {
      const to = href.replace(SITE, '');
      if (to !== from) inbound.set(to, (inbound.get(to) ?? new Set()).add(from));
    }
  }
  const sitemap = path.join(outDir, 'sitemap.xml');
  if (!existsSync(sitemap)) problems.push('sitemap.xml is missing');
  for (const [, loc = ''] of existsSync(sitemap) ? readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g) : []) {
    const route = loc.replace(SITE, '');
    if (!loc.startsWith(SITE) || !loc.endsWith('/')) problems.push(`sitemap: ${loc} is not on ${SITE} in the slashed form`);
    else if (!existsSync(servedFile(outDir, route))) problems.push(`sitemap: ${loc} has no page in the output`);
    else if (route !== '/' && (inbound.get(route)?.size ?? 0) < 2) problems.push(`sitemap: ${loc} is linked from fewer than 2 pages`);
  }
  const languages = [...new Set([...pages.keys()].map(languageOf))];
  const inLanguage = (lang: string): Map<string, string> => new Map([...pages].filter(([file]) => languageOf(file) === lang).map(([file, html]) => [lang ? file.slice(lang.length + 1) : file, html]));
  const english = inLanguage('');
  for (const lang of languages) {
    const own = inLanguage(lang);
    problems.push(...homeAndShowcaseProblems(own, lang));
    for (const file of english.keys()) if (!own.has(file)) problems.push(`${lang}/${file} is missing`);
    for (const [file, html] of own) if (!isExcepted(file) && !isRedirectPage(html)) problems.push(...languageProblems(html, lang, languages).map((p) => `${lang ? `${lang}/` : ''}${file}: ${p}`));
  }
  for (const [from, to] of REDIRECTS) {
    const file = servedFile(outDir, from);
    if (!existsSync(file) || !isRedirectPage(readFileSync(file, 'utf8'))) problems.push(`redirect ${from} → ${to} was not written`);
    if (!existsSync(servedFile(outDir, to))) problems.push(`redirect target ${to} has no page`);
  }
  return problems;
}

/** A page names its own language and direction, and every language's copy of itself (eat-this D-023, ten languages). */
function languageProblems(html: string, lang: string, languages: readonly string[]): string[] {
  const problems: string[] = [];
  const tag = /<html[^>]*>/.exec(html)?.[0] ?? '';
  const said = /\slang="?([\w-]+)/.exec(tag)?.[1];
  if (said !== (lang || 'en-GB')) problems.push(`<html lang> is ${said}`);
  if (/\sdir="?rtl/.test(tag) !== (lang === 'ar' || lang === 'ur')) problems.push('the reading direction is wrong');
  if (languages.length < 2) return problems;
  const named = new Set([...html.matchAll(/<link[^>]+hreflang="?([\w-]+)/gi)].map((m) => m[1]));
  if (named.size !== languages.length + 1) problems.push(`names ${named.size} language copies, not ${languages.length + 1}`);
  return problems;
}

/**
 * The home-page standard and "More from Zaions" (projects-finalization-record#2 docs-home standard and (B), 2026-12-18).
 *
 * @param pages - one language's built pages by their file, without the language folder
 * @param lang - the language, empty for English
 * @returns the problems found
 */
export function homeAndShowcaseProblems(pages: ReadonlyMap<string, string>, lang = ''): string[] {
  const problems: string[] = [];
  const base = lang ? `/${lang}` : '';
  const app = `https://eatthis.aoneahsan.com${base}`;
  const home = pages.get('index.html') ?? '';
  const main = /<main[\s>][\s\S]*?<\/main>/.exec(home)?.[0] ?? '';
  // Chinese and Japanese put no space between words, so their home is measured in characters.
  const long = lang === 'zh-Hans' || lang === 'ja' ? main.replace(/<[^>]+>|\s/g, '').length / 2 : words(main);
  if (long < 500) problems.push(`index.html: ${long} visible words in <main>, under 500`);
  const faq = [...home.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1] ?? '') as {'@type'?: string; mainEntity?: {name: string; acceptedAnswer: {text: string}}[]}; } catch { return {}; } }).find((j) => j['@type'] === 'FAQPage');
  const n = faq?.mainEntity?.length ?? 0;
  if (n < 4 || n > 6) problems.push(`index.html: FAQPage has ${n} questions, not 4 to 6`);
  const text = main.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  for (const q of faq?.mainEntity ?? []) for (const s of [q.name, q.acceptedAnswer.text]) if (!text.includes(s)) problems.push(`index.html: FAQ text not on the page: ${s.slice(0, 40)}`);
  if (!/<time datetime="\d{4}-\d{2}-\d{2}">/.test(main)) problems.push('index.html: no last-updated <time>');
  if (!/BreadcrumbList/.test(home)) problems.push('index.html: no BreadcrumbList');
  for (const href of [lang ? app : `${app}/`, `${app}/pricing`, `${app}/apps`, 'https://aoneahsan.com/']) {
    if (!new RegExp(`<a[^>]+href="${href.replace(/[./]/g, '\\$&')}"[^>]*>`).test(main)) problems.push(`index.html: no body link to ${href}`);
  }
  if (!pages.has('ecosystem/index.html')) problems.push('ecosystem/index.html is missing');
  const products = [...pages.keys()].filter((file) => /^ecosystem\/[^/]+\/index\.html$/.test(file));
  if (products.length !== 24) problems.push(`${products.length} product pages under ecosystem/, not 24`);
  for (const [file, html] of pages) {
    if (isExcepted(file) || isRedirectPage(html)) continue;
    problems.push(...hiddenWordProblems(html).map((p) => `${file}: ${p}`));
    if (file === 'ecosystem/index.html') continue;
    const block = /<section id="more-from-zaions"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
    const links = [...block.matchAll(/<a href="(https:\/\/[^"]+)"([^>]*)>/g)];
    const hosts = new Set(links.map(([, href = '']) => new URL(href).host));
    if (hosts.size !== 20) problems.push(`${file}: "More from Zaions" links ${hosts.size} product hosts, not 20`);
    if ([...hosts].some((h) => !OWN_HOST.test(h)) || links.some(([, , attrs = '']) => /nofollow|ugc|sponsored/.test(attrs))) problems.push(`${file}: a "More from Zaions" link is not ours or not followed`);
    if (hosts.has('eatthis.aoneahsan.com')) problems.push(`${file}: "More from Zaions" lists Eat This itself`);
    if (!html.includes(`href="${base}/ecosystem/"`)) problems.push(`${file}: no link to ${base}/ecosystem/`);
  }
  return lang ? problems.map((p) => `${lang}/${p}`) : problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const siteDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const problems = siteProblems(path.join(siteDir, 'build'), readFileSync(path.join(siteDir, 'docusaurus.config.ts'), 'utf8'));
  if (problems.length > 0) {
    process.stderr.write(`seo-contract: ${problems.length} problem(s)\n${problems.slice(0, 60).join('\n')}\n`);
    process.exit(1);
  }
  process.stdout.write('seo-contract: the build passes\n');
}
