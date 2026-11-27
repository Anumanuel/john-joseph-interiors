import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Picture from './Picture.jsx';
import { services } from '../data/services.js';

const showWork = (filter) => window.dispatchEvent(new CustomEvent('jj:filter', { detail: filter }));

/**
 * Desktop: five expanding panels (hover, focus or click to open one).
 * Tablet/mobile: a swipeable row of cards with everything visible.
 */
export default function Services() {
  const [active, setActive] = useState(0);

  return (
    <section className="services section" id="services" tabIndex={-1} aria-labelledby="services-title">
      <div className="container">
        <div className="section-head">
          <div className="section-head__main">
            <p className="label" data-reveal="up">
              <span className="label__rule" aria-hidden="true" />
              Services
            </p>
            <h2 className="h2" id="services-title" data-split>
              From the ceiling above to the <em>garden</em> outside.
            </h2>
          </div>
          <p className="section-head__aside" data-reveal="up">
            Five areas of work, one standard of finish — each shown with a photograph from the portfolio.
          </p>
        </div>

        <ol className="panels" aria-label="Services">
          {services.map((s, i) => (
            <li
              key={s.number}
              className={`panel${active === i ? ' is-active' : ''}`}
              data-reveal="up"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <div className="panel__media">
                <Picture slug={s.image} alt={s.alt} sizes="(min-width: 1024px) 45vw, 80vw" imgClassName="panel__img" />
              </div>
              <div className="panel__shade" aria-hidden="true" />
              <span className="panel__num">{s.number}</span>
              <span className="panel__vtitle" aria-hidden="true">
                {s.title}
              </span>
              <div className="panel__body">
                <h3 className="panel__title">{s.title}</h3>
                <p className="panel__text">{s.description}</p>
                <a href="#work" className="panel__link" onClick={() => showWork(s.filter)}>
                  <span>View related work</span>
                  <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ol>
        <p className="panels__hint" aria-hidden="true">
          Swipe to explore →
        </p>
      </div>
    </section>
  );
}
