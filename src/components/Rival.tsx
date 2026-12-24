import Link from '@docusaurus/Link';
import hub from '@site/src/data/competitors.json';
import said from '@words/hub.json';
import site from '@words/site.json';
import {appPage, day, fill, FORMAT_LANG, ours, Rich} from '@site/src/words';

/*
 * The docs half of the Comparison Hub. Same dated facts as the app (src/data/competitors.json is copied from
 * eat-this/docs/comparison-hub by `yarn sync:hub` before every build, with the app's translations of its sentences as
 * `src/words/<language>/hub.json`), a different job: moving across.
 * Every link to another company opens a new tab with rel="noopener noreferrer nofollow".
 */

type Status = 'yes' | 'no' | 'partial' | 'not-stated';
interface Claim { status: Status; source?: string; note?: string }
interface Price { plan: string; amount: number | null; currency: string | null; period: 'month' | 'year' | null; note: string | null; source: string }
interface Competitor { slug: string; name: string; officialUrl: string; whatItIs: string; lastChecked: string; prices: Price[]; features: Record<string, Claim>; strongerThere: string; strongerHere: string }

const DATA = hub as unknown as { lastChecked: string; features: { key: string; label: string }[]; ours: { features: Record<string, Claim> }; competitors: Competitor[] };
const RIVALS = [...DATA.competitors].sort((a, b) => a.name.localeCompare(b.name));
const {rival} = site;

/** A fact's sentence in this language. */
const s = (sentence: string): string => (said as Record<string, string>)[sentence] ?? sentence;
const short = (iso: string) => day(iso, 'short');
const inside = (to: string) => function Inside(inner: string) { return <Link to={to}>{inner}</Link>; };

function priceText(p: Price): string {
  if (p.amount === null) return rival.notThere;
  if (p.amount === 0) return rival.free;
  const price = `${p.currency ? `${p.currency} ` : ''}${p.amount.toLocaleString(FORMAT_LANG)}`;
  return p.period ? fill(p.period === 'month' ? rival.aMonth : rival.aYear, {price}) : price;
}

function Out({ href }: { href: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer nofollow">{href.replace(/^https?:\/\//, '')}</a>;
}

/** The list on the hub page: one line per app with its check date. */
export function HubList() {
  return (
    <ul>
      {RIVALS.map((c) => (
        <li key={c.slug}><Link to={`/guide/compare/${c.slug}`}>{c.name}</Link>: {s(c.whatItIs)} <em>({fill(rival.read, {day: short(c.lastChecked)})})</em></li>
      ))}
    </ul>
  );
}

/** One app: how it differs, what it costs, the rows that differ, how to use Eat This beside it, and the sources. */
export function Rival({ slug }: { slug: string }) {
  const c = DATA.competitors.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown competitor ${slug}`);
  const {name} = c;
  const sources = [...new Set([c.officialUrl, ...c.prices.map((p) => p.source), ...Object.values(c.features).map((f) => f.source)].filter((u): u is string => !!u))];
  const differ = DATA.features.filter((f) => (c.features[f.key]?.status ?? 'not-stated') !== DATA.ours.features[f.key].status);
  const steps = {app: ours(appPage('/welcome')), filters: inside('/guide/filters'), ways: inside('/guide/ways-in'), ranking: inside('/guide/ranking'), sources: inside('/guide/sources')};
  return (
    <>
      <p><Rich text={rival.intro} values={{name, what: s(c.whatItIs), day: short(c.lastChecked)}} parts={{day: (x) => <time dateTime={c.lastChecked}>{x}</time>}} /></p>

      <h2>{rival.differTitle}</h2>
      <p>{s(c.strongerThere)}</p>
      <p>{s(c.strongerHere)}</p>
      <table>
        <thead><tr><th>{rival.whatItDoes}</th><th>{name}</th><th>Eat This</th></tr></thead>
        <tbody>
          {differ.map((f) => {
            const them = c.features[f.key] ?? { status: 'not-stated' as const };
            return <tr key={f.key}><td>{s(f.label)}</td><td>{rival.status[them.status]}{them.note ? ` (${s(them.note)})` : ''}</td><td>{rival.status[DATA.ours.features[f.key].status]}</td></tr>;
          })}
        </tbody>
      </table>

      <h2>{rival.costsTitle}</h2>
      <ul>{c.prices.map((p) => <li key={`${p.plan}-${p.period}-${p.amount}`}>{name} {p.plan}: {priceText(p)}{p.note ? ` (${s(p.note)})` : ''}</li>)}</ul>
      <p><Rich text={rival.ourPrice} parts={{pricing: ours(appPage('/pricing'))}} /></p>

      <h2>{fill(rival.besideTitle, {name})}</h2>
      <p>{fill(rival.besideLead, {name})}</p>
      <ol>{rival.steps.map((x) => <li key={x}><Rich text={x} parts={steps} /></li>)}</ol>

      <h2>{rival.checkTitle}</h2>
      <p>{fill(rival.checkLead, {name, day: short(c.lastChecked)})}</p>
      <ul>{sources.map((u) => <li key={u}><Out href={u} /></li>)}</ul>
      <p><Rich text={rival.same} values={{name}} parts={{app: ours(appPage(`/compare-apps/${slug}`))}} /></p>
    </>
  );
}
