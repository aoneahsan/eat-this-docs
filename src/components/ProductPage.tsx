import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import site from '@words/site.json';
import {fill, OUTWARD, ownPage} from '@site/src/words';
import {ECOSYSTEM, kindOf, pageOf, PLATFORMS, thing, visit, wordsOf} from '@site/src/data/ecosystem';

const {eco} = site;

/** /ecosystem/<id>/: one of our other products, for a reader who wants to know what it does and where it stops. */
export default function ProductPage({product}: {product: {id: string}}) {
  const at = ECOSYSTEM.findIndex((p) => p.id === product.id);
  const p = ECOSYSTEM[at];
  const next = ECOSYSTEM[(at + 1) % ECOSYSTEM.length];
  if (!p || !next) throw new Error(`${product.id} is not in src/data/ecosystem.json`);
  const {title, description, intro, sections} = wordsOf(p);
  const crumbs = [[site.guideName, '/'], [eco.title, '/ecosystem/'], [p.name, pageOf(p)]] as const;
  const data = [
    {'@context': 'https://schema.org', ...thing(p)},
    {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, path], i) => ({'@type': 'ListItem', position: i + 1, name, item: ownPage(path)}))},
  ];
  return (
    <Layout title={title} description={description}>
      <Head>{data.map((d, i) => <script key={i} type="application/ld+json">{JSON.stringify(d)}</script>)}</Head>
      <main className="container margin-vert--xl">
        <p><Link to="/">{site.guideName}</Link> / <Link to="/ecosystem/">{eco.title}</Link> / {p.name}</p>
        <div className="eco-page">
          <article>
            <h1>{title}</h1>
            <p className="eco-page__intro">{intro}</p>
            {sections.map((s) => <section key={s.heading}><h2>{s.heading}</h2><p>{s.body}</p></section>)}
          </article>
          <div className="eco-page__card">
            <img className="eco-mark" src={`/img/ecosystem/${p.id}.svg`} alt="" width={64} height={64} />
            <p className="zaions-band__name">{p.name}</p>
            <p>{kindOf(p)}</p>
            <ul>
              <li><a href={p.liveUrl} target="_blank" rel="noopener">{visit(p)}</a></li>
              {p.docsUrl ? <li><a href={p.docsUrl} target="_blank" rel="noopener">{fill(eco.guideOf, {name: p.name})} {OUTWARD}</a></li> : null}
              {PLATFORMS.filter(([key]) => p.platforms[key]).map(([key, label]) => <li key={key}><a href={p.platforms[key]} target="_blank" rel="noopener">{label} {OUTWARD}</a></li>)}
            </ul>
          </div>
        </div>
        <p className="eco-links"><Link to="/ecosystem/">{eco.back}</Link><Link to={pageOf(next)}>{fill(eco.nextOf, {name: next.name})}</Link></p>
      </main>
    </Layout>
  );
}
