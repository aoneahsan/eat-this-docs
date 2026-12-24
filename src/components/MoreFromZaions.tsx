import {useCallback, useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import site from '@words/site.json';
import {fill} from '@site/src/words';
import {ECOSYSTEM_SECTION, lineOf, pageOf, visit} from '@site/src/data/ecosystem';

const {eco} = site;
const SLIDE_MS = 10_000;
const TOTAL = ECOSYSTEM_SECTION.length;

/** How far one card is from the next, how many show, and which one is first. */
function measure(track: HTMLUListElement): {at: number; per: number; last: number; cards: HTMLElement[]} {
  const cards = [...track.children] as HTMLElement[];
  const step = Math.abs((cards[1]?.offsetLeft ?? 0) - (cards[0]?.offsetLeft ?? 0)) || 1;
  const per = Math.max(1, Math.round(track.clientWidth / step));
  return {at: Math.round(Math.abs(track.scrollLeft) / step), per, last: Math.max(0, cards.length - per), cards};
}

/**
 * "More from Zaions" above the footer of every guide page: the app's dark band and the owner's main products in his
 * order, each with a followed link (`noopener` only: they are ours) and its own page here. It moves on one card every
 * ten seconds, waits under a pointer or the focus, and never moves by itself with reduced motion.
 */
export default function MoreFromZaions() {
  const track = useRef<HTMLUListElement>(null);
  const held = useRef(false);
  const [calm, setCalm] = useState(true);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState({from: 1, to: 1});

  const read = useCallback(() => {
    if (!track.current) return;
    const {at, per} = measure(track.current);
    const next = {from: at + 1, to: Math.min(TOTAL, at + per)};
    setSeen((was) => (was.from === next.from && was.to === next.to ? was : next));
  }, []);

  const move = useCallback((by: 1 | -1) => {
    if (!track.current) return;
    const {at, last, cards} = measure(track.current);
    const next = by === 1 ? (at >= last ? 0 : at + 1) : at === 0 ? last : at - 1;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.current.scrollTo({left: (cards[next]?.offsetLeft ?? 0) - (cards[0]?.offsetLeft ?? 0), behavior: still ? 'auto' : 'smooth'});
  }, []);

  useEffect(() => {
    setCalm(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [read]);

  useEffect(() => {
    if (paused || calm) return undefined;
    const timer = window.setInterval(() => { if (!held.current && !document.hidden) move(1); }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [paused, calm, move, seen.from]);

  const hold = useCallback(() => { held.current = true; }, []);
  const release = useCallback(() => { held.current = false; }, []);
  return (
    <section id="more-from-zaions" className="zaions-band" aria-roledescription="carousel" aria-labelledby="eco-title" onPointerEnter={hold} onPointerLeave={release} onFocus={hold} onBlur={release}>
      <div className="container padding-vert--xl">
        <div className="zaions-band__head">
          <div>
            <h2 id="eco-title">{eco.title}</h2>
            <p className="zaions-band__lead">{eco.bandLead}</p>
          </div>
          <div className="zaions-band__controls">
            <button type="button" aria-label={eco.previous} onClick={() => move(-1)}><span aria-hidden="true">←</span></button>
            <span className="zaions-band__count">{fill(eco.of, {shown: seen.to > seen.from ? `${seen.from}–${seen.to}` : seen.from, total: TOTAL})}</span>
            <button type="button" aria-label={eco.next} onClick={() => move(1)}><span aria-hidden="true">→</span></button>
            <button type="button" aria-label={paused ? eco.play : eco.pause} style={{visibility: calm ? 'hidden' : undefined}} onClick={() => setPaused((p) => !p)}><span aria-hidden="true">{paused ? '▶' : '❚❚'}</span></button>
          </div>
        </div>
        <ul ref={track} className="zaions-band__track" onScroll={read} aria-live={paused || calm ? 'polite' : 'off'}>
          {ECOSYSTEM_SECTION.map((p) => (
            <li key={p.id} className="zaions-band__card">
              <img className="eco-mark" src={`/img/ecosystem/${p.id}.svg`} alt="" width={48} height={48} loading="lazy" decoding="async" />
              <p className="zaions-band__name">{p.name}</p>
              <p className="zaions-band__line">{lineOf(p)}</p>
              <p className="eco-links"><a href={p.liveUrl} target="_blank" rel="noopener">{visit(p)}</a><Link to={pageOf(p)} aria-label={fill(eco.detailsOf, {name: p.name})}>{eco.details}</Link></p>
            </li>
          ))}
        </ul>
        <Link className="button button--outline zaions-band__all" to="/ecosystem/">{eco.all}</Link>
      </div>
    </section>
  );
}
