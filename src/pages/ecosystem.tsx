import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import {useHistory, useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import Layout from '@theme/Layout';
import {ECOSYSTEM, kindOf, pageOf, thing, visit, type EcoProduct} from '@site/src/data/ecosystem';

const SITE = 'https://eatthis-docs.aoneahsan.com';
const VIEWS = [['grid', 'Cards'], ['list', 'List'], ['table', 'Table']] as const;

const Links = ({p}: {p: EcoProduct}) => (
  <span className="eco-links"><a href={p.liveUrl} target="_blank" rel="noopener">{visit(p)}</a><Link to={pageOf(p)} aria-label={`Details: ${p.name}`}>Details</Link></span>
);
const Mark = ({id}: {id: string}) => <img className="eco-mark" src={`/img/ecosystem/${id}.svg`} alt="" width={48} height={48} loading="lazy" decoding="async" />;

/** /ecosystem/: every other Zaions product as cards, a list or a table (`?view=`), each with its site and its own page here. */
export default function Ecosystem() {
  const {search, pathname} = useLocation();
  const history = useHistory();
  const asked = useIsBrowser() ? new URLSearchParams(search).get('view') : null;
  const view = asked === 'list' || asked === 'table' ? asked : 'grid';
  const list = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'More from Zaions', url: `${SITE}/ecosystem/`, publisher: {'@id': 'https://zaions.com/#organization'},
    mainEntity: {'@type': 'ItemList', itemListElement: ECOSYSTEM.map((p, i) => ({'@type': 'ListItem', position: i + 1, item: thing(p)}))},
  };
  return (
    <Layout title={`More from Zaions: ${ECOSYSTEM.length} other products`} description="Every other product the Zaions team makes, from a pregnancy record to a Linux cleaner: a line on each, a page about it, and links to its site and guide.">
      <Head><script type="application/ld+json">{JSON.stringify(list)}</script></Head>
      <main className="container margin-vert--xl">
        <p><Link to="/">Eat This guide</Link> / More from Zaions</p>
        <h1>More from Zaions</h1>
        <p>Zaions is the small team behind Eat This. Here is everything else we make: what each one does, where it stops, and where to find it.</p>
        <div role="group" aria-label="Show as" className="eco-views">
          {VIEWS.map(([key, label]) => <button key={key} type="button" aria-pressed={key === view} onClick={() => history.replace(key === 'grid' ? pathname : `${pathname}?view=${key}`)}>{label}</button>)}
        </div>
        {view === 'table' ? (
          <div className="eco-table">
            <table>
              <thead><tr><th scope="col">Product</th><th scope="col">What it does</th><th scope="col">Kind</th><th scope="col">Links</th></tr></thead>
              <tbody>{ECOSYSTEM.map((p) => <tr key={p.id}><th scope="row">{p.name}</th><td>{p.line}</td><td>{kindOf(p)}</td><td><Links p={p} /></td></tr>)}</tbody>
            </table>
          </div>
        ) : (
          <ul className={view === 'grid' ? 'eco-grid' : 'eco-list'}>
            {ECOSYSTEM.map((p) => <li key={p.id}><Mark id={p.id} /><div><small>{kindOf(p)}</small><h2>{p.name}</h2><p>{p.line}</p></div><Links p={p} /></li>)}
          </ul>
        )}
      </main>
    </Layout>
  );
}
