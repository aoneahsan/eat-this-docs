/**
 * The guide's /about-developer/ (aoneahsan-cccs-about-developer). The vision is the kit's `docs/OWNER-VISION.md` in the
 * third person; every date comes from the git history of the kit, the app and this guide, or the kit's decision log.
 */

export const UPDATED = '2026-12-21';

export const LEAD = 'Ahsan Mahmood, known online as aoneahsan, built Eat This and the guide you’re reading, because the plain facts about food were already public and still hard to reach past the ads, the reels and the supplement pitches.';

export const VISION: readonly string[] = [
  'Good food knowledge already exists. What Ahsan kept running into was that people couldn’t get to it through the social media and the advertising piled on top. He wanted one quiet place to get it.',
  'You pick what you need: more protein, B12, something for a bloated stomach, a snack at 4 pm. Eat This names the plainest, most natural foods that do the job, says why in one line, and gives the number that matters.',
  'From there you go as deep as you like, and that’s where this guide comes in. Every list shows the best source, the best cheap one and the one worth paying more for, filtered to the way you actually eat, and these pages explain how each of those is worked out. It suggests and never diagnoses.',
];

/** [ISO date, what happened]: the app's milestones and the guide's own. */
export const JOURNEY: readonly (readonly [string, string])[] = [
  ['2026-11-09', 'Ahsan asks for Eat This, and it starts the same day with its first decisions and a catalogue of whole foods, each value with its source.'],
  ['2026-11-10', 'The app goes live at eatthis.aoneahsan.com, and this guide is published beside it: the four ways in, ranking, filters, sources, evidence and safety, reminders, plans and privacy, and a page for each of 11 other food apps.'],
  ['2026-11-11', 'Mother & baby joins the app and the guide: stages and daily needs, food safety, feelings and conditions, and how each fact was checked.'],
  ['2026-11-12', 'Guide pages for your account, Ask and Speak and the daily plan, and the guide’s own feed of changed pages.'],
  ['2026-11-13', 'The white-label and licensing section.'],
  ['2026-11-17', 'Plus and Family open for payment on the web.'],
  ['2026-11-19', 'Deleting an account moves to one self-serve page in the app, and the account guide follows.'],
  ['2026-11-21', 'The developers section: access keys, the API, assistants, webhooks, the calendar feed and two-step sign-in.'],
  ['2026-12-18', 'This home page is rewritten to start with what a new reader needs, with its questions answered in plain view.'],
];

export const BUILT: readonly string[] = [
  'The guide is a Docusaurus site published on GitHub Pages, and every page is plain HTML before any script runs. The app it describes is React and TypeScript, with Supabase holding accounts and synced settings.',
  'The rules the guide explains are the app’s own: no number without its source record, whole foods only, warning signs before any food, and the same line on every suggestion, a suggestion, not a diagnosis. When the app changes one of them, the guide page changes with it.',
];

/** [label, address, internal]: all ours, so all followed. */
export const MORE: readonly (readonly [string, string, boolean])[] = [
  ['Every other Zaions product, one line each', '/ecosystem/', true],
  ['Ahsan’s projects on aoneahsan.com', 'https://aoneahsan.com/projects', false],
  ['The Eat This project page', 'https://aoneahsan.com/projects/com.aoneahsan.eatthis', false],
  ['Zaions', 'https://zaions.com', false],
  ['Ahsan on GitHub', 'https://github.com/aoneahsan', false],
  ['Ahsan on LinkedIn', 'https://www.linkedin.com/in/aoneahsan', false],
];

export const EMAIL = 'aoneahsan@gmail.com';
