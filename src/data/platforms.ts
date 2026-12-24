import site from '@words/site.json';
import {appPage} from '../words';

/**
 * Every place Eat This is released — the ONLY place a store or surface URL lives in this docs site
 * (standard aoneahsan-cccs-platform-links). Each surface passed its release proof on `verified`:
 * the web app, this site and the Google Play listing answered 200. The words are `apps` in `src/words/<language>/site.json`.
 */
export type PlatformId = keyof typeof site.apps.places;

export interface Platform { id: PlatformId; href: string; primary?: boolean; verified: string; name: string; title: string; text: string; cta: string }

const place = (id: PlatformId, href: string, verified: string, primary = false): Platform => ({id, href, verified, primary, ...site.apps.places[id]});

export const PLATFORMS: readonly Platform[] = [
  place('web', appPage('/'), '2026-11-20', true),
  place('android', 'https://play.google.com/store/apps/details?id=com.aoneahsan.eatthis', '2026-12-24'),
  place('docs', 'https://eatthis-docs.aoneahsan.com', '2026-11-20'),
];

/** This site is the docs surface. */
export const CURRENT_SURFACE: PlatformId = 'docs';
