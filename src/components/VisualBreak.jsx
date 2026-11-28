import { useRef } from 'react';
import Picture from './Picture.jsx';
import { gsap, SplitText, prefersReducedMotion } from '../lib/gsap.js';
import { useIdleGSAP } from '../hooks/useIdleGSAP.js';

/**
 * A cinematic pause. The section is taller than the viewport and its inner
 * frame is `position: sticky`, so no ScrollTrigger pinning is needed: the
 * image opens from an inset window to full-bleed while the words light up.
 */
export default function VisualBreak() {
  const root = useRef(null);

  useIdleGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const split = SplitText.create(q('.break__title')[0], { type: 'words', wordsClass: 'break__word' });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom bottom', scrub: 0.6 },
      });
      tl.fromTo(
        q('.break__media'),
        { clipPath: 'inset(16% 20% 16% 20% round 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.55 }
      )
        .fromTo(q('.break__img'), { scale: 1.3 }, { scale: 1, duration: 0.8 }, 0)
        .fromTo(split.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.035, duration: 0.2 }, 0.3)
        .fromTo(q('.break__caption'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.15 }, 0.75);
    },
    { scope: root }
  );

  return (
    <section className="break" ref={root} aria-labelledby="break-title">
      <div className="break__sticky">
        <div className="break__media">
          <Picture
            slug="tray-ceiling-crown-moulding-cove-light"
            alt="Tray ceiling with stepped crown moulding glowing with warm cove light"
            sizes="100vw"
            className="break__picture"
            imgClassName="break__img"
          />
          <div className="break__shade" aria-hidden="true" />
        </div>
        <div className="break__content">
          <h2 className="break__title" id="break-title">
            It’s not just about the space. It’s about how it <em>feels.</em>
          </h2>
          <p className="break__caption">
            <span className="break__caption-dot" aria-hidden="true" />
            From the portfolio — tray ceiling with crown moulding &amp; cove light
          </p>
        </div>
      </div>
    </section>
  );
}
