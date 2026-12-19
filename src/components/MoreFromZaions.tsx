import Link from '@docusaurus/Link';
import {ECOSYSTEM_SECTION} from '@site/src/data/ecosystem';

/**
 * "More from Zaions" above the footer of every guide page (the app's dummy amendment H1): the app's dark band, the
 * other products' names, a line each, and a followed link to each (`noopener` only: they are ours).
 */
export default function MoreFromZaions() {
  return (
    <section id="more-from-zaions" className="zaions-band" aria-labelledby="eco-title">
      <div className="container padding-vert--xl">
        <h2 id="eco-title">More from Zaions</h2>
        <p className="zaions-band__lead">Zaions is the small team behind Eat This. These are some of the other things we make.</p>
        <ul className="zaions-band__grid">
          {ECOSYSTEM_SECTION.map((p) => (
            <li key={p.id} className="zaions-band__card">
              <p className="zaions-band__name">{p.name}</p>
              <p className="zaions-band__line">{p.line}</p>
              <a href={p.liveUrl} target="_blank" rel="noopener">Visit {p.visitName ?? p.name} ↗</a>
            </li>
          ))}
        </ul>
        <Link className="button button--outline zaions-band__all" to="/ecosystem/">See all products from Zaions</Link>
      </div>
    </section>
  );
}
