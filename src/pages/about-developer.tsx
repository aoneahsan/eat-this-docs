import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import about from '@words/about.json';
import site from '@words/site.json';
import {appPage, day, FORMAT_LANG, ours, OUTWARD, ownPage, Rich} from '@site/src/words';

/** The day `src/words/en/about.json` last changed. */
const UPDATED = '2026-12-21';

const aboutLd = {
  '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${ownPage('/about-developer/')}#page`, url: ownPage('/about-developer/'), name: about.title, description: about.description,
  dateModified: UPDATED, inLanguage: new Intl.Locale(FORMAT_LANG).baseName, isPartOf: {'@id': 'https://eatthis-docs.aoneahsan.com/#website'}, mainEntity: {'@id': 'https://aoneahsan.com/#person'},
};
const crumbLd = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
  {'@type': 'ListItem', position: 1, name: site.guideName, item: ownPage('/')}, {'@type': 'ListItem', position: 2, name: about.crumb, item: ownPage('/about-developer/')}]};

/**
 * /about-developer/ (aoneahsan-cccs-about-developer): who built Eat This and this guide, the idea, the dated history,
 * how it's built, more, contact. The vision is the kit's `docs/OWNER-VISION.md` in the third person; every date comes
 * from the git history of the kit, the app and this guide, or the kit's decision log.
 */
export default function AboutDeveloper() {
  return (
    <Layout title={about.title} description={about.description}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(aboutLd)}</script>
        <script type="application/ld+json">{JSON.stringify(crumbLd)}</script>
      </Head>
      <main className="container margin-vert--xl">
        <p><Link to="/">{site.guideName}</Link> / {about.crumb}</p>
        <h1>{about.heading}</h1>
        <p className="hero__subtitle">{about.lead}</p>
        <p>
          <a className="button button--primary button--lg margin-right--sm" href="https://aoneahsan.com" target="_blank" rel="noopener">{about.portfolio} {OUTWARD}</a>
          <a className="button button--secondary button--lg" href="https://zaions.com" target="_blank" rel="noopener">{about.zaions} {OUTWARD}</a>
        </p>

        <h2 className="margin-top--xl">{about.visionTitle}</h2>
        {about.vision.map((p) => <p key={p}>{p}</p>)}

        <h2 className="margin-top--xl">{about.journeyTitle}</h2>
        <p>{about.journeyLead}</p>
        <ol>{about.journey.map((x) => <li key={x.text}><time dateTime={x.date}><strong>{day(x.date)}</strong></time>: {x.text}</li>)}</ol>

        <h2 className="margin-top--xl">{about.builtTitle}</h2>
        {about.built.map((p) => <p key={p}>{p}</p>)}

        <h2 className="margin-top--xl">{about.moreTitle}</h2>
        <p>{about.moreLead}</p>
        <ul>{about.more.map((x) => <li key={x.href}>{x.href.startsWith('/') ? <Link to={x.href}>{x.label}</Link> : <a href={x.href} target="_blank" rel="noopener">{x.label} {OUTWARD}</a>}</li>)}</ul>

        <h2 className="margin-top--xl">{about.touchTitle}</h2>
        <p><Rich text={about.touch} parts={{mail: (x) => <a href={`mailto:${x}`}>{x}</a>, faq: (x) => <Link to="/guide/faq/">{x}</Link>, app: ours(appPage('/'))}} /></p>
      </main>
    </Layout>
  );
}
