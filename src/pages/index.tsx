import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import home from '@words/home.json';
import site from '@words/site.json';
import {appPage, day, ours, ownPage, Rich} from '@site/src/words';

/** The day this page's words last changed. Bump it with any change to `src/words/en/home.json`. */
const UPDATED = '2026-12-21';

const inside = (to: string) => function Inside(inner: string) { return <Link to={to}>{inner}</Link>; };

/** The questions are shown on the page and, word for word, in the FAQPage JSON-LD. */
const faqLd = {'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: home.faq.map((x) => ({'@type': 'Question', name: x.question, acceptedAnswer: {'@type': 'Answer', text: x.answer}}))};
const crumbLd = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: site.guideName, item: ownPage('/')}]};

const Steps = ({of}: {of: {title: string; body: string}[]}) => <ol>{of.map((x) => <li key={x.title}><strong>{x.title}.</strong> {x.body}</li>)}</ol>;
const Terms = ({of}: {of: {term: string; meaning: string}[]}) => <dl className="home-faq">{of.map((x) => <div key={x.term}><dt>{x.term}</dt><dd>{x.meaning}</dd></div>)}</dl>;

/** The guide's home: the working behind an answer, set up, worked through, explained. Every number is the app's own. */
export default function Home() {
  const [motherPage, safetyPage, feelingsPage] = home.motherLinks;
  const [accountPage, plansPage, deletePage] = home.accountLinks;
  return (
    <Layout title={home.metaTitle} description={home.metaDescription}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(crumbLd)}</script>
      </Head>
      <main className="container margin-vert--xl">
        <h1>{home.title}</h1>
        <p className="hero__subtitle">{home.subtitle}</p>
        <p>{home.intro1}</p>
        <p><Rich text={home.intro2} parts={{app: ours(appPage('/'))}} /></p>
        <p>
          <Link className="button button--primary button--lg margin-right--sm" to="/guide/start/">{home.startButton}</Link>
          <a className="button button--secondary button--lg" href={appPage('/')} target="_blank" rel="noopener">{home.openApp}</a>
        </p>
        <ul>{home.facts.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>

        <h2 className="margin-top--xl">{home.startTitle}</h2>
        <ol>{home.start.map((x) => <li key={x.to}><Link to={x.to}>{x.title}</Link>: {x.line}</li>)}</ol>

        <h2 className="margin-top--xl">{home.setupTitle}</h2>
        <p>{home.setupLead}</p>
        <Steps of={home.setup} />
        <p><Rich text={home.setupNote} parts={{reminders: inside('/guide/reminders/')}} /></p>

        <h2 className="margin-top--xl">{home.firstTitle}</h2>
        <p>{home.firstLead}</p>
        <Steps of={home.first} />
        <p><Rich text={home.firstNote} parts={{calc: ours('https://ztools.zaions.com/protein-intake-calculator')}} /></p>

        <h2 className="margin-top--xl">{home.waysTitle}</h2>
        <p>{home.waysLead}</p>
        <Terms of={home.ways} />
        <p><Link to="/guide/ways-in/">{home.waysMore}</Link></p>

        <h2 className="margin-top--xl">{home.motherTitle}</h2>
        {home.mother.map((p) => <p key={p}>{p}</p>)}
        <p><Link to="/guide/mother/">{motherPage}</Link> · <Link to="/guide/mother/food-safety/">{safetyPage}</Link> · <Link to="/guide/mother/feelings/">{feelingsPage}</Link></p>

        <h2 className="margin-top--xl">{home.guidesTitle}</h2>
        <ul className="home-guides">{home.guides.map((x) => <li key={x.to}><Link to={x.to}>{x.title}</Link><br />{x.line}</li>)}</ul>

        <h2 className="margin-top--xl">{home.ideasTitle}</h2>
        <p>{home.ideasLead}</p>
        {home.ideas.map((x) => (
          <div key={x.title}>
            <h3>{x.title}</h3>
            <p>{x.body} <Link to={x.to}>{x.more}</Link></p>
          </div>
        ))}

        <h2 className="margin-top--xl">{home.accountTitle}</h2>
        {home.account.map((p) => <p key={p}>{p}</p>)}
        <p><Link to="/guide/account/">{accountPage}</Link> · <Link to="/guide/plans-and-privacy/">{plansPage}</Link> · <a href={appPage('/delete-account')} target="_blank" rel="noopener">{deletePage}</a></p>

        <h2 className="margin-top--xl">{home.glossaryTitle}</h2>
        <Terms of={home.glossary} />

        <h2 className="margin-top--xl">{home.fixesTitle}</h2>
        <p>{home.fixesLead}</p>
        <table>
          <thead><tr>{home.fixesHead.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
          <tbody>{home.fixes.map((x) => <tr key={x.see}><td>{x.see}</td><td>{x.why}</td><td>{x.to ? <Link to={x.to}>{x.read}</Link> : null}</td></tr>)}</tbody>
        </table>

        <h2 className="margin-top--xl">{home.codeTitle}</h2>
        <p><Rich text={home.code} parts={{developers: inside('/guide/developers/')}} /></p>

        <h2 className="margin-top--xl">{home.plansTitle}</h2>
        <p><Rich text={home.plans} parts={{pricing: ours(appPage('/pricing')), apps: ours(appPage('/apps'))}} /></p>

        <h2 className="margin-top--xl">{home.faqTitle}</h2>
        <dl className="home-faq">{home.faq.map((x) => <div key={x.question}><dt>{x.question}</dt><dd>{x.answer}</dd></div>)}</dl>

        <h2 className="margin-top--xl">{home.whoTitle}</h2>
        <p><Rich text={home.who} parts={{about: inside('/about-developer/')}} /></p>

        <p className="margin-top--xl"><small>
          <Rich text={home.updated} values={{day: day(UPDATED)}} parts={{day: (x) => <time dateTime={UPDATED}>{x}</time>, ahsan: ours('https://aoneahsan.com/'), zaions: ours('https://zaions.com/')}} />
        </small></p>
      </main>
    </Layout>
  );
}
