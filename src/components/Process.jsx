import { useRef } from 'react';
import Picture from './Picture.jsx';
import { ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { useIdleGSAP } from '../hooks/useIdleGSAP.js';
import { processSteps } from '../data/services.js';

export default function Process() {
  const root = useRef(null);

  // A progress line fills as you read through the steps; each step lights up as it is reached.
  useIdleGSAP(
    () => {
      const steps = root.current.querySelectorAll('.step');
      const track = root.current.querySelector('.steps');
      if (prefersReducedMotion()) {
        track.style.setProperty('--p', 1);
        steps.forEach((s) => s.classList.add('is-active'));
        return;
      }
      ScrollTrigger.create({
        trigger: track,
        start: 'top 75%',
        end: 'bottom 60%',
        scrub: true,
        onUpdate: (self) => {
          track.style.setProperty('--p', self.progress.toFixed(4));
          steps.forEach((s, i) => s.classList.toggle('is-active', self.progress >= i / steps.length + 0.02 || self.progress > 0.98));
        },
      });
    },
    { scope: root }
  );

  return (
    <section className="process section" id="process" ref={root} tabIndex={-1} aria-labelledby="process-title">
      <div className="container">
        <div className="section-head">
          <div className="section-head__main">
            <p className="label" data-reveal="up">
              <span className="label__rule" aria-hidden="true" />
              Process
            </p>
            <h2 className="h2" id="process-title" data-split>
              A simple, considered way of <em>working.</em>
            </h2>
          </div>
          <p className="section-head__aside" data-reveal="up">
            Four clear steps, from the first conversation to the final walk-through.
          </p>
        </div>

        <div className="steps" style={{ '--p': 0 }}>
          <span className="steps__track" aria-hidden="true">
            <span className="steps__fill" />
          </span>
          <ol className="steps__list">
            {processSteps.map((s) => (
              <li className="step" key={s.number}>
                <span className="step__dot" aria-hidden="true" />
                <div className="step__body" data-reveal="up">
                  <span className="step__num">{s.number}</span>
                  <h3 className="step__title">{s.title}</h3>
                  <p className="step__text">{s.text}</p>
                </div>
                <figure className="step__media" data-reveal="clip">
                  <Picture slug={s.image} alt={s.alt} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 40vw, 85vw" />
                </figure>
              </li>
            ))}
          </ol>
        </div>
        <p className="process__note" data-reveal="up">
          Process photographs are illustrative stock imagery, not project photos.
        </p>
      </div>
    </section>
  );
}
