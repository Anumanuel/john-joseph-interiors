import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from '../lib/gsap.js';
import { onIntroDone } from '../lib/intro.js';

// Run non-urgent work when the main thread is free (falls back to a timeout).
const whenIdle = (fn) =>
  'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 1200 }) : window.setTimeout(fn, 200);

/**
 * Declarative scroll animations. Add attributes in JSX:
 *   data-split              heading lines rise out of a mask
 *   data-reveal="up"        fade + rise (batched, staggered)
 *   data-reveal="clip"      image frame unmasks from the bottom, image settles
 *   data-reveal="line"      hairline draws from the left
 *   data-parallax="8"       inner image drifts ±8% while in view
 *
 * Initial hidden states live in animations.css and only apply under
 * html.js — if scripts fail, the inline fail-safe reveals everything.
 */
export function useScrollReveals(scopeRef) {
  useGSAP(
    (context, contextSafe) => {
      const scope = scopeRef.current;
      if (!scope) return;
      // JS is running: the inline fail-safe must not force the no-animation mode.
      window.__jjReady = true;
      if (prefersReducedMotion()) return;

      // Everything here concerns content below the fold, so it is set up after
      // the intro and once the browser is idle — keeping first load responsive.
      let cancelled = false;
      const setup = contextSafe(() => {
        if (!cancelled) setupReveals(scope);
      });
      const off = onIntroDone(() => whenIdle(setup));
      return () => {
        cancelled = true;
        off();
      };
    },
    { scope: scopeRef }
  );
}

function setupReveals(scope) {
  const q = gsap.utils.selector(scope);

  q('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { visibility: 'visible' });
        return gsap.fromTo(
          self.lines,
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1.25,
            ease: 'expo.out',
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        );
      },
    });
  });

  ScrollTrigger.batch(q('[data-reveal="up"]'), {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(
        batch,
        { autoAlpha: 0, y: 44 },
        { autoAlpha: 1, y: 0, duration: 1.15, ease: 'expo.out', stagger: 0.08, overwrite: true }
      ),
  });

  q('[data-reveal="clip"]').forEach((el) => {
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
    if (img) tl.fromTo(img, { scale: 1.28 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.15);
  });

  q('[data-reveal="line"]').forEach((el) => {
    gsap.fromTo(
      el,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }
    );
  });

  q('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax) || 8;
    gsap.fromTo(
      el,
      { yPercent: -amt },
      {
        yPercent: amt,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  });

  ScrollTrigger.refresh();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
