import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import Picture, { imageMeta } from './Picture.jsx';
import Lightbox from './Lightbox.jsx';
import { gsap, Flip, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { useIdleGSAP } from '../hooks/useIdleGSAP.js';
import { filters, projects } from '../data/projects.js';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Editorial masonry: unequal column widths + staggered column starts.
const LAYOUTS = [
  { min: 1100, fr: [1.14, 0.86, 1], offset: [0, 140, 56], gap: 32, vgap: 56 },
  { min: 640, fr: [1, 1], offset: [0, 96], gap: 20, vgap: 40 },
  { min: 0, fr: [1], offset: [0], gap: 0, vgap: 40 },
];
const ROW = 4; // px per grid row
const CAPTION = 84; // fixed caption block height (px), mirrored in CSS

function computeLayout(items, width) {
  const L = LAYOUTS.find((l) => width >= l.min);
  const cols = L.fr.length;
  const totalFr = L.fr.reduce((a, b) => a + b, 0);
  const colW = L.fr.map((f) => ((width - L.gap * (cols - 1)) * f) / totalFr);
  const bottoms = [...L.offset];
  const placed = {};
  items.forEach((p) => {
    const c = bottoms.indexOf(Math.min(...bottoms));
    const m = imageMeta(p.image);
    const inset = cols > 1 && p.inset ? 0.82 : 1;
    const h = colW[c] * inset * (m.h / m.w) + CAPTION;
    const rowStart = Math.round(bottoms[c] / ROW) + 1;
    const span = Math.ceil(h / ROW);
    placed[p.id] = { col: c + 1, rowStart, span, inset, align: c % 2 ? 'start' : 'end' };
    bottoms[c] = (rowStart - 1 + span) * ROW + L.vgap;
  });
  return { template: L.fr.map((f) => `${f}fr`).join(' '), gap: L.gap, placed };
}

export default function Portfolio() {
  const root = useRef(null);
  const grid = useRef(null);
  const [filter, setFilter] = useState('all');
  const [width, setWidth] = useState(0);
  const [lightbox, setLightbox] = useState(null); // index within `visible`
  const flipState = useRef(null);
  const busy = useRef(false);

  const visible = useMemo(() => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)), [filter]);
  const counts = useMemo(() => {
    const c = { all: projects.length };
    projects.forEach((p) => (c[p.category] = (c[p.category] || 0) + 1));
    return c;
  }, []);
  const layout = useMemo(() => (width ? computeLayout(visible, width) : null), [visible, width]);

  // Measure the grid width (layout is computed from it, no per-card measuring).
  useIsoLayoutEffect(() => {
    const el = grid.current;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    setWidth(Math.round(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [layout]);

  const applyFilter = useCallback(
    (key) => {
      if (key === filter || busy.current) return;
      const cards = gsap.utils.toArray('.work-card:not(.is-hidden)', grid.current);
      const next = key === 'all' ? projects : projects.filter((p) => p.category === key);
      const nextIds = new Set(next.map((p) => p.id));
      const leaving = cards.filter((c) => !nextIds.has(c.dataset.flipId));
      const staying = cards.filter((c) => nextIds.has(c.dataset.flipId));
      if (prefersReducedMotion()) {
        setFilter(key);
        return;
      }
      busy.current = true;
      const commit = () => {
        flipState.current = { state: Flip.getState(staying), leaving };
        setFilter(key);
      };
      if (!leaving.length) commit();
      else gsap.to(leaving, { autoAlpha: 0, scale: 0.94, duration: 0.35, ease: 'power2.in', onComplete: commit });
    },
    [filter]
  );

  // After the filtered layout renders: FLIP the cards that stayed, fade in newcomers.
  useIsoLayoutEffect(() => {
    const f = flipState.current;
    if (!f) return;
    flipState.current = null;
    gsap.set(f.leaving, { clearProps: 'opacity,visibility,transform' });
    const all = gsap.utils.toArray('.work-card:not(.is-hidden)', grid.current);
    const stayingIds = new Set(f.state.elementStates.map((s) => s.id));
    const entering = all.filter((c) => !stayingIds.has(c.dataset.flipId));
    Flip.from(f.state, { duration: 0.9, ease: 'expo.inOut', nested: true, prune: true });
    gsap.fromTo(
      entering,
      { autoAlpha: 0, y: 60 },
      { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.25, clearProps: 'transform' }
    );
    gsap.delayedCall(1, () => {
      busy.current = false;
      ScrollTrigger.refresh();
    });
  }, [filter]);

  // Services cards can request a filter.
  useEffect(() => {
    const onFilter = (e) => {
      setTimeout(() => applyFilter(e.detail), 500);
    };
    window.addEventListener('jj:filter', onFilter);
    return () => window.removeEventListener('jj:filter', onFilter);
  }, [applyFilter]);

  // Reveal each card's image the first time it scrolls into view.
  useIdleGSAP(
    () => {
      if (prefersReducedMotion()) return;
      ScrollTrigger.batch('.work-card__inner', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { autoAlpha: 0, y: 70 },
            { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, overwrite: true }
          );
          batch.forEach((el, i) => {
            const media = el.querySelector('.work-card__media');
            const img = el.querySelector('img');
            gsap.fromTo(media, { clipPath: 'inset(12% 8% 12% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', delay: i * 0.1 });
            gsap.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'expo.out', delay: i * 0.1 });
          });
        },
      });
    },
    { scope: root }
  );

  return (
    <section className="work section" id="work" ref={root} tabIndex={-1} aria-labelledby="work-title">
      <div className="container">
        <div className="section-head section-head--work">
          <div className="section-head__main">
            <p className="label" data-reveal="up">
              <span className="label__rule" aria-hidden="true" />
              Selected work <span className="label__count">({String(projects.length).padStart(2, '0')})</span>
            </p>
            <h2 className="h2" id="work-title" data-split>
              A closer look at the <em>work.</em>
            </h2>
          </div>
          <p className="section-head__aside" data-reveal="up">
            A collection of interior details, decorative finishes and creative spaces.
          </p>
        </div>

        <div className="filters" role="group" aria-label="Filter work by category" data-reveal="up">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`filter${filter === f.key ? ' is-active' : ''}`}
              aria-pressed={filter === f.key}
              onClick={() => applyFilter(f.key)}
            >
              {f.label}
              <sup>{String(counts[f.key] || 0).padStart(2, '0')}</sup>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
        </p>

        <ul
          ref={grid}
          className={`work-grid${layout ? ' is-laid-out' : ''}`}
          style={layout ? { gridTemplateColumns: layout.template, columnGap: layout.gap } : undefined}
        >
          {projects.map((p) => {
            const pos = layout?.placed[p.id];
            const shown = visible.includes(p);
            const meta = imageMeta(p.image);
            return (
              <li
                key={p.id}
                data-flip-id={p.id}
                className={`work-card${shown ? '' : ' is-hidden'}`}
                style={
                  pos
                    ? {
                        gridColumn: pos.col,
                        gridRow: `${pos.rowStart} / span ${pos.span}`,
                        '--inset': pos.inset,
                        '--align': pos.align === 'end' ? 'flex-end' : 'flex-start',
                      }
                    : undefined
                }
              >
                <div className="work-card__inner">
                  <button
                    type="button"
                    className="work-card__media"
                    style={{ aspectRatio: `${meta.w} / ${meta.h}` }}
                    onClick={() => setLightbox(visible.indexOf(p))}
                    aria-label={`Open ${p.title} full screen`}
                    data-cursor="View"
                    tabIndex={shown ? 0 : -1}
                  >
                    <Picture
                      slug={p.image}
                      alt={p.alt}
                      sizes="(min-width: 1100px) 34vw, (min-width: 640px) 48vw, 100vw"
                      imgClassName="work-card__img"
                    />
                    <span className="work-card__zoom" aria-hidden="true">
                      <Plus size={18} strokeWidth={1.5} />
                    </span>
                  </button>
                  <div className="work-card__caption">
                    <span className="work-card__meta">
                      <span className="work-card__num">N°{p.number}</span>
                      <span>{p.discipline}</span>
                    </span>
                    <h3 className="work-card__title">{p.title}</h3>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <Lightbox items={visible} index={lightbox} onChange={setLightbox} onClose={() => setLightbox(null)} />
    </section>
  );
}
