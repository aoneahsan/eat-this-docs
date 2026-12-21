import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {BUILT, EMAIL, JOURNEY, LEAD, MORE, UPDATED, VISION} from '@site/src/data/aboutDeveloper';

const SITE = 'https://eatthis-docs.aoneahsan.com';
const TITLE = 'About the developer of Eat This';
const DESCRIPTION = 'Ahsan Mahmood built Eat This and this guide at Zaions: why he made it, the dated history of the app and the guide since 9 November 2026, and how both are built.';
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});

const aboutLd = {
  '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${SITE}/about-developer/#page`, url: `${SITE}/about-developer/`, name: TITLE, description: DESCRIPTION,
  dateModified: UPDATED, inLanguage: 'en-GB', isPartOf: {'@id': `${SITE}/#website`}, mainEntity: {'@id': 'https://aoneahsan.com/#person'},
};
const crumbLd = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
  {'@type': 'ListItem', position: 1, name: 'Eat This guide', item: `${SITE}/`}, {'@type': 'ListItem', position: 2, name: 'About the developer', item: `${SITE}/about-developer/`}]};

/** /about-developer/: who built Eat This and this guide, the idea, the dated history, how it's built, more, contact. */
export default function AboutDeveloper() {
  return (
    <Layout title={TITLE} description={DESCRIPTION}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(aboutLd)}</script>
        <script type="application/ld+json">{JSON.stringify(crumbLd)}</script>
      </Head>
      <main className="container margin-vert--xl">
        <p><Link to="/">Eat This guide</Link> / About the developer</p>
        <h1>Built by Ahsan Mahmood</h1>
        <p className="hero__subtitle">{LEAD}</p>
        <p>
          <a className="button button--primary button--lg margin-right--sm" href="https://aoneahsan.com" target="_blank" rel="noopener">Visit Ahsan’s portfolio ↗</a>
          <a className="button button--secondary button--lg" href="https://zaions.com" target="_blank" rel="noopener">Zaions, the team behind it ↗</a>
        </p>

        <h2 className="margin-top--xl">The idea he started from</h2>
        {VISION.map((p) => <p key={p}>{p}</p>)}

        <h2 className="margin-top--xl">How Eat This and its guide got here</h2>
        <p>Each date comes from the project’s own history: the commits of the app, this guide and the project kit, and its decision log.</p>
        <ol>{JOURNEY.map(([date, text]) => <li key={text}><time dateTime={date}><strong>{day(date)}</strong></time>: {text}</li>)}</ol>

        <h2 className="margin-top--xl">How it’s put together</h2>
        {BUILT.map((p) => <p key={p}>{p}</p>)}

        <h2 className="margin-top--xl">More from Ahsan and Zaions</h2>
        <p>Zaions is the small team Ahsan runs, and Eat This is one of its products.</p>
        <ul>{MORE.map(([label, href, internal]) => <li key={href}>{internal ? <Link to={href}>{label}</Link> : <a href={href} target="_blank" rel="noopener">{label} ↗</a>}</li>)}</ul>

        <h2 className="margin-top--xl">Getting in touch</h2>
        <p>
          A number that looks wrong, a guide page that doesn’t match the app, or a question about your account: write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. The{' '}
          <Link to="/guide/faq/">questions page</Link> answers the common ones first, and the <a href="https://eatthis.aoneahsan.com/" target="_blank" rel="noopener">Eat This web app</a> is where every answer lives.
        </p>
      </main>
    </Layout>
  );
}
