/**
 * What a translated guide may not do (`yarn words`, part of `yarn build`): miss a page or a word, change a link, a code
 * sample, a number, a heading's place or a table's shape, or leave a sentence in English. The word files use the app's own
 * gate (`../eat-this/src/i18n/localeGate.ts`), as the build already reads the app's comparison facts.
 *
 * `node plugins/words-contract.mts [language]` checks one language.
 */
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileProblems} from '../../eat-this/src/i18n/localeGate.ts';

const APP = 'https://eatthis.aoneahsan.com';
const WORDS = ['site', 'home', 'about', 'ecosystem'];
/** Pages of the app whose address carries no language. */
const PERSONAL = /^\/(?:account|ask|developers|favourites|plan|reminders|settings|sign-in|welcome)(?:[/?#]|$)/;
const json = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

function pages(dir: string, base = dir): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? (e.name === 'search-consoles' ? [] : pages(path.join(dir, e.name), base)) : /\.mdx?$/.test(e.name) && e.name !== 'PACKAGES.md' ? [path.relative(base, path.join(dir, e.name))] : []));
}

const fences = (s: string): string[] => [...s.matchAll(/^\s*```[\s\S]*?^\s*```/gm)].map((m) => m[0]);
const prose = (s: string): string => s.replace(/^\s*```[\s\S]*?^\s*```/gm, '');
const links = (s: string, lang: string): string[] => [...prose(s).matchAll(/\]\(([^)\s]+)/g)].map((m) => (m[1] ?? '').replace(`${APP}/${lang}`, APP).replace(/#.*$/, '')).sort();
const inline = (s: string): string[] => [...prose(s).matchAll(/`([^`\n]+)`/g)].map((m) => m[1] ?? '').sort();
const headings = (s: string): string => [...prose(s).matchAll(/^(#{1,6}) /gm)].map((m) => m[1]).join(' ');
const rows = (s: string): string => [...prose(s).matchAll(/^\|.*\|\s*$/gm)].map((m) => m[0].replace(/\\\|/g, '').split('|').length).join(' ');
const keys = (s: string): string => [...(/^---\n([\s\S]*?)\n---/.exec(s)?.[1] ?? '').matchAll(/^(\w+):/gm)].map((m) => m[1]).join(' ');
const numbers = (s: string): string[] => [...prose(s).replace(/\]\([^)]+\)|`[^`\n]+`/g, '').matchAll(/\d+(?:[.,\u00a0\u202f ]\d{3})*(?:[.,]\d+)?/g)].map((m) => m[0].replace(/\D/g, '')).sort();
/** An afternoon time as the 24-hour clock most languages write: "1:30" is "13:30". */
const day24 = (s: string): string => s.replace(/\b(\d|1[01]):([0-5]\d)\b/g, (_, h: string, m: string) => `${Number(h) + 12}:${m}`);
const missing = (a: string[], b: string[]): string[] => { const left = [...b]; return a.filter((x) => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false; }); };

/** Problems of one translated page against its English. */
export function pageProblems(en: string, said: string, lang: string): string[] {
  const out: string[] = [];
  for (const [what, of] of [['front matter keys', keys], ['headings', headings], ['table shape', rows]] as const) if (of(en) !== of(said)) out.push(`${what} differ`);
  if (fences(en).join('\n') !== fences(said).join('\n')) out.push('a code sample changed');
  for (const [what, of] of [['link', links], ['code word', inline]] as const) {
    const [a, b] = [of(en, lang), of(said, lang)];
    for (const x of missing(a, b)) out.push(`${what} missing: ${x}`);
    for (const x of missing(b, a)) out.push(`${what} added: ${x}`);
  }
  const lost = [en, day24(en)].map((x) => missing(numbers(x), numbers(said))).sort((a, b) => a.length - b.length)[0] ?? [];
  for (const x of lost) out.push(`number missing: ${x}`);
  for (const [, to = ''] of prose(said).matchAll(new RegExp(`\\]\\(${APP}(/[^)\\s]*)`, 'g'))) {
    const own = to.replace(`/${lang}`, '') || '/';
    const right = PERSONAL.test(own) ? own : `/${lang}${own === '/' ? '' : own}`;
    if (to.replace(/\/$/, '') !== right.replace(/\/$/, '')) out.push(`link to the app should be ${right}, not ${to}`);
  }
  const lines = new Set(prose(en).split('\n').map((l) => l.trim()).filter((l) => /[a-z]{3,} [a-z]{2,} [a-z]{2,}/.test(l) && !/^(import|<)/.test(l)));
  for (const l of prose(said).split('\n')) if (lines.has(l.trim())) out.push(`still English: ${l.trim().slice(0, 60)}`);
  return out;
}

export function languageProblems(lang: string): string[] {
  const out: string[] = [];
  for (const name of WORDS) {
    const file = `src/words/${lang}/${name}.json`;
    if (!existsSync(file)) out.push(`${file} is missing`);
    else out.push(...fileProblems(json(`src/words/en/${name}.json`), json(file), lang).map((p) => `${file}: ${p}`));
  }
  const root = `i18n/${lang}/docusaurus-plugin-content-docs/current`;
  for (const page of pages('docs')) {
    const file = path.join(root, page);
    if (!existsSync(file)) out.push(`${file} is missing`);
    else out.push(...pageProblems(readFileSync(path.join('docs', page), 'utf8'), readFileSync(file, 'utf8'), lang).map((p) => `${file}: ${p}`));
  }
  if (existsSync(root)) for (const page of pages(root)) if (!existsSync(path.join('docs', page))) out.push(`${root}/${page} has no English page`);
  return out;
}

const asked = process.argv.slice(2);
const langs = asked.length ? asked : readdirSync('src/words', {withFileTypes: true}).filter((d) => d.isDirectory() && d.name !== 'en' && existsSync(`src/words/${d.name}/site.json`)).map((d) => d.name);
const problems = langs.flatMap(languageProblems);
if (problems.length) {
  process.stderr.write(`words: ${problems.length} problem(s)\n${problems.slice(0, 80).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(`words: ${langs.length} translated language(s) whole\n`);
