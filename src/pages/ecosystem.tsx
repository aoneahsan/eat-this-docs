import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {CATEGORY, ECOSYSTEM} from '@site/src/data/ecosystem';

const SITE = 'https://eatthis-docs.aoneahsan.com';

/** /ecosystem/: every other Zaions product, its line, its site and its guide where it has one. */
export default function Ecosystem() {
  const list = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'More from Zaions', url: `${SITE}/ecosystem/`, publisher: {'@id': 'https://zaions.com/#organization'},
    mainEntity: {'@type': 'ItemList', itemListElement: ECOSYSTEM.map((p, i) => ({'@type': 'ListItem', position: i + 1, url: p.liveUrl, name: p.name}))},
  };
  return (
    <Layout title={`More from Zaions: ${ECOSYSTEM.length} other products`} description="Every other product the Zaions team makes, from a pregnancy tracker to a Linux cleaner, with one line about each and links to its site and guide.">
      <Head><script type="application/ld+json">{JSON.stringify(list)}</script></Head>
      <main className="container margin-vert--xl">
        <p><Link to="/">Eat This guide</Link> / More from Zaions</p>
        <h1>More from Zaions</h1>
        <p>Zaions is the small team behind Eat This. Here is everything else we make: what each one does, a link to it, and its guide where it has one.</p>
        <ul className="eco-grid">
          {ECOSYSTEM.map((p) => (
            <li key={p.id}>
              <small>{CATEGORY[p.category]}</small>
              <h2>{p.name}</h2>
              <p style={{flex: 1}}>{p.line}</p>
              <p>
                <a href={p.liveUrl} target="_blank" rel="noopener">Visit {p.visitName ?? p.name} ↗</a>
                {p.docsUrl ? <a href={p.docsUrl} target="_blank" rel="noopener">{p.name} guide ↗</a> : null}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </Layout>
  );
}
