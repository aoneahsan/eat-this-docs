import words from '@words/ecosystem.json';
import site from '@words/site.json';
import {fill, OUTWARD} from '../words';
import roster from './ecosystem.json';

/**
 * "More from Zaions" for this guide (standard aoneahsan-cccs-ecosystem-showcase): every other production product, from
 * `projects-finalization-record/ecosystem/products.json` (its commit is `sourceCommit` in the JSON), in the owner's
 * order. Never Eat This itself, SNGDC, the notebook or FilesHub. Each line and page is this guide's own, written from the
 * roster's facts: `src/words/<language>/ecosystem.json`.
 */
export interface EcoProduct {
  id: string;
  name: string;
  /** What a link calls the site, when that is not the product's name. */
  visitName?: string;
  /** `developer` marks the owner's portfolio: a person, not a product. */
  kind?: string;
  /** The owner's own order, 1 to 20; absent on a product that is only on /ecosystem/. */
  mainOrder?: number;
  category: string;
  liveUrl: string;
  docsUrl: string | null;
  platforms: Record<string, string>;
}

/** This guide's words about one product. */
export interface EcoWords {line: string; title: string; description: string; intro: string; sections: {heading: string; body: string}[]}

export const ECOSYSTEM: readonly EcoProduct[] = (roster.products as unknown as EcoProduct[]).filter((p) => p.id !== 'eatthis');

/** The cards above the footer on every page: the twenty main products (plugins/seo-contract.mts checks the count). */
export const ECOSYSTEM_SECTION = ECOSYSTEM.filter((p) => p.mainOrder);

const KINDS: Record<string, string> = site.eco.kinds;

/** Where else a product is released; its site and its guide have their own links. */
export const PLATFORMS: readonly (readonly [string, string])[] = [
  ['playStore', 'Google Play'], ['chromeWebStore', 'Chrome Web Store'], ['npm', 'npm'], ['npmReactNative', 'npm, React Native'],
  ['pubDev', 'pub.dev'], ['desktop', site.eco.desktop], ['github', 'GitHub'],
];

export const wordsOf = (p: EcoProduct): EcoWords => {
  const own = (words as Record<string, EcoWords>)[p.id];
  if (!own) throw new Error(`no words for ${p.id} in ecosystem.json`);
  return own;
};
export const lineOf = (p: EcoProduct): string => wordsOf(p).line;
export const kindOf = (p: EcoProduct): string => (KINDS[p.kind === 'developer' ? 'developer' : p.category] ?? '');
export const visit = (p: EcoProduct): string => `${fill(site.eco.visit, {name: p.visitName ?? p.name})} ${OUTWARD}`;
export const pageOf = (p: EcoProduct): string => `/ecosystem/${p.id}/`;

const PERSON = {'@id': 'https://aoneahsan.com/#person'};

/** One of our products as structured data; the owner's portfolio is a page about a person, never an application. */
export const thing = (p: EcoProduct): object => (p.kind === 'developer'
  ? {'@type': 'WebPage', name: p.visitName ?? p.name, url: p.liveUrl, about: PERSON}
  : {'@type': 'SoftwareApplication', name: p.name, url: p.liveUrl, applicationCategory: kindOf(p), description: lineOf(p), creator: PERSON});
