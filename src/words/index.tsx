import type {ReactNode} from 'react';
import {Fragment} from 'react';

/**
 * This guide's own words come from `src/words/<language>/`, one folder per language, English first. `@words` is the
 * folder of the language being built (docusaurus.config.ts), so a page carries one language only. A sentence with a link
 * in it is one string: `<app>go to the app</app>` names the link, and the page says where it goes.
 */

/** The language of this build: `en`, `ar`, … */
export const LANG = process.env.DOCS_LANG ?? 'en';
const FORMAT: Record<string, string> = {en: 'en-GB', hi: 'hi-u-nu-latn', ar: 'ar-u-nu-latn', ur: 'ur-PK-u-nu-latn'};
export const FORMAT_LANG = FORMAT[LANG] ?? LANG;
/** The arrow of a link that leaves for another site, in the page's reading direction. */
export const OUTWARD = LANG === 'ar' || LANG === 'ur' ? '↖' : '↗';

const SITE = 'https://eatthis-docs.aoneahsan.com';
const APP = 'https://eatthis.aoneahsan.com';
/** Pages of the app whose address carries no language: they open in the reader's saved one. */
const PERSONAL = /^\/(?:account|ask|developers|favourites|plan|reminders|settings|sign-in|welcome)(?:\/|$)/;

/** A page of the app in this language. */
export const appPage = (path: string): string => (LANG === 'en' || PERSONAL.test(path) ? `${APP}${path}` : `${APP}/${LANG}${path === '/' ? '' : path}`);
/** One of this guide's own addresses in this language, for structured data. */
export const ownPage = (path: string): string => (LANG === 'en' ? `${SITE}${path}` : `${SITE}/${LANG}${path}`);

/** A sentence with its values. */
export const fill = (text: string, values: Record<string, string | number>): string => text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(values[k] ?? ''));

/** A date in words: "21 December 2026". */
export const day = (iso: string, month: 'long' | 'short' = 'long'): string =>
  new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString(FORMAT_LANG, {day: 'numeric', month, year: 'numeric', timeZone: 'UTC'});

type Part = (inner: string) => ReactNode;
/** A sentence whose tags become links or emphasis: every tag in it must be in `parts`. */
export function Rich({text, values = {}, parts = {}}: {text: string; values?: Record<string, string | number>; parts?: Record<string, Part>}): ReactNode {
  const all: Record<string, Part> = {b: (inner) => <strong>{inner}</strong>, ...parts};
  const out = fill(text, values).split(/(<\w+>[^<]*<\/\w+>)/).map((piece, i) => {
    const tag = /^<(\w+)>([^<]*)<\/\w+>$/.exec(piece);
    if (!tag) return piece;
    const part = all[tag[1] ?? ''];
    if (!part) throw new Error(`no link for <${tag[1]}> in: ${text}`);
    return <Fragment key={i}>{part(tag[2] ?? '')}</Fragment>;
  });
  return <>{out}</>;
}

/** A followed link to a page of ours in a new tab. */
export const ours = (href: string): Part => function Ours(inner) { return <a href={href} target="_blank" rel="noopener">{inner}</a>; };
