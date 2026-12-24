import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import {useHistory, useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import Layout from '@theme/Layout';
import site from '@words/site.json';
import {fill, ownPage} from '@site/src/words';
import {ECOSYSTEM, kindOf, lineOf, pageOf, thing, visit, type EcoProduct} from '@site/src/data/ecosystem';

const {eco} = site;
const VIEWS = [['grid', eco.views.grid], ['list', eco.views.list], ['table', eco.views.table]] as const;

const Links = ({p}: {p: EcoProduct}) => (
  <span className="eco-links"><a href={p.liveUrl} target="_blank" rel="noopener">{visit(p)}</a><Link to={pageOf(p)} aria-label={fill(eco.detailsOf, {name: p.name})}>{eco.details}</Link></span>
);
const Mark = ({id}: {id: string}) => <img className="eco-mark" src={`/img/ecosystem/${id}.svg`} alt="" width={48} height={48} loading="lazy" decoding="async" />;

/** /ecosystem/: every other Zaions product as cards, a list or a table (`?view=`), each with its site and its own page here. */
export default function Ecosystem() {
  const {search, pathname} = useLocation();
  const history = useHistory();
  const asked = useIsBrowser() ? new URLSearchParams(search).get('view') : null;
  const view = asked === 'list' || asked === 'table' ? asked : 'grid';
  const list = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: eco.title, url: ownPage('/ecosystem/'), publisher: {'@id': 'https://zaions.com/#organization'},
    mainEntity: {'@type': 'ItemList', itemListElement: ECOSYSTEM.map((p, i) => ({'@type': 'ListItem', position: i + 1, item: thing(p)}))},
  };
  return (
    <Layout title={fill(eco.metaTitle, {n: ECOSYSTEM.length})} description={eco.metaDescription}>
      <Head><script type="application/ld+json">{JSON.stringify(list)}</script></Head>
      <main className="container margin-vert--xl">
        <p><Link to="/">{site.guideName}</Link> / {eco.title}</p>
        <h1>{eco.title}</h1>
        <p>{eco.lead}</p>
        <div role="group" aria-label={eco.showAs} className="eco-views">
          {VIEWS.map(([key, label]) => <button key={key} type="button" aria-pressed={key === view} onClick={() => history.replace(key === 'grid' ? pathname : `${pathname}?view=${key}`)}>{label}</button>)}
        </div>
        {view === 'table' ? (
          <div className="eco-table">
            <table>
              <thead><tr>{eco.head.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
              <tbody>{ECOSYSTEM.map((p) => <tr key={p.id}><th scope="row">{p.name}</th><td>{lineOf(p)}</td><td>{kindOf(p)}</td><td><Links p={p} /></td></tr>)}</tbody>
            </table>
          </div>
        ) : (
          <ul className={view === 'grid' ? 'eco-grid' : 'eco-list'}>
            {ECOSYSTEM.map((p) => <li key={p.id}><Mark id={p.id} /><div><small>{kindOf(p)}</small><h2>{p.name}</h2><p>{lineOf(p)}</p></div><Links p={p} /></li>)}
          </ul>
        )}
      </main>
    </Layout>
  );
}
