import { readFileSync } from 'node:fs';
import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

const LANG = process.env.DOCUSAURUS_CURRENT_LOCALE ?? 'en';
const { sidebar } = JSON.parse(readFileSync(`src/words/${LANG}/site.json`, 'utf8')) as { sidebar: Record<string, string> };
const APP = `https://eatthis.aoneahsan.com${LANG === 'en' ? '' : `/${LANG}`}`;

const sidebars: SidebarsConfig = {
  guide: ['start', 'ways-in', 'ranking', 'filters', 'sources', 'evidence-and-safety', 'reminders', 'account', 'ask', 'daily-plan', 'plans-and-privacy', 'faq',
    { type: 'category', label: sidebar.mother, link: { type: 'doc', id: 'mother/index' }, items: ['mother/stages', 'mother/food-safety', 'mother/feelings', 'mother/how-we-check'] },
    { type: 'category', label: sidebar.developers, link: { type: 'doc', id: 'developers/index' }, items: ['developers/access-keys', 'developers/api', 'developers/assistants', 'developers/webhooks', 'developers/calendar-feed', 'developers/two-step-sign-in', 'developers/changelog'] },
    { type: 'category', label: sidebar.whiteLabel, link: { type: 'doc', id: 'white-label/overview' }, items: ['white-label/delivery', 'white-label/setup', 'white-label/updates', 'white-label/verify', 'white-label/faq'] },
    { type: 'category', label: sidebar.compare, link: { type: 'doc', id: 'compare/index' }, items: ['compare/cronometer', 'compare/fooducate', 'compare/lifesum', 'compare/lose-it', 'compare/myfitnesspal', 'compare/myfooddata', 'compare/mynetdiary', 'compare/nutritionvalue', 'compare/usda-fooddata-central', 'compare/yazio', 'compare/yuka'] },
    { type: 'link', label: sidebar.open, href: `${APP}/` },
    { type: 'link', label: sidebar.plans, href: `${APP}/pricing` }],
};

export default sidebars;
