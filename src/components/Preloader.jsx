import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap.js';
import { markIntroDone } from '../lib/intro.js';
import { siteConfig } from '../data/siteConfig.js';

const LETTERS = siteConfig.wordmark.split('');

function waitForHeroAssets(timeout = 2600) {
  const img = document.querySelector('.hero__media img');
  const imgReady = !img || img.complete ? Promise.resolve() : new Promise((r) => {
    img.addEventListener('load', r, { once: true });
    img.addEventListener('error', r, { once: true });
  });
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  return Promise.race([Promise.all([imgReady, fonts]), new Promise((r) => setTimeout(r, timeout))]);
}

/**
 * Short intro: a tray ceiling is drawn in perspective, the counter follows
 * real loading of fonts + hero image, the "light" switches on, and the
 * curtain lifts into the hero. Plays once per browser session; skipped
 * entirely for reduced-motion users.
 */
export default function Preloader() {
  const root = useRef(null);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const html = document.documentElement;
    const finish = () => {
      html.classList.remove('is-loading');
      try {
        sessionStorage.setItem('jj-intro-seen', '1');
      } catch (e) {
        /* private mode */
      }
      setMounted(false);
    };

    if (html.classList.contains('intro-skip') || html.classList.contains('no-anim')) {
      markIntroDone();
      finish();
      return;
    }

    let cancelled = false;
    const el = root.current;
    const q = gsap.utils.selector(el);
    const counter = { v: 0 };
    const setCount = () => {
      const n = q('.preloader__count-num')[0];
      if (n) n.textContent = String(Math.round(counter.v)).padStart(3, '0');
    };

    const ctx = gsap.context(() => {
      gsap.set(q('.preloader__letter'), { yPercent: 110 });
      gsap.set(q('.preloader__mark path'), { drawSVG: '0%' });
      gsap.set(q('.preloader__mark, .preloader__word, .preloader__bottom'), { visibility: 'visible' });
      const draw = gsap.timeline();
      draw
        .fromTo(q('.pl-outer'), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 1.1, ease: 'expo.inOut' })
        .fromTo(q('.pl-diag'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7, ease: 'power3.inOut', stagger: 0.06 }, 0.55)
        .fromTo(q('.pl-inner'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.8, ease: 'power3.inOut' }, 0.95)
        .to(q('.preloader__letter'), { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.035 }, 0.6)
        .fromTo(q('.preloader__meta'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.3);
    }, el);

    (async () => {
      await new Promise((r) => {
        gsap.to(counter, { v: 86, duration: 1.25, ease: 'power2.inOut', onUpdate: setCount, onComplete: r });
      });
      await waitForHeroAssets();
      if (cancelled) return;
      await new Promise((r) => gsap.to(counter, { v: 100, duration: 0.45, ease: 'power2.out', onUpdate: setCount, onComplete: r }));
      if (cancelled) return;
      ctx.add(() => {
        const out = gsap.timeline({ onComplete: finish });
        out
          .to(q('.pl-light'), { opacity: 1, duration: 0.5, ease: 'power2.out' })
          .to(q('.preloader__mark'), { scale: 1.06, duration: 0.9, ease: 'expo.inOut' }, 0)
          .to(q('.preloader__letter'), { yPercent: -110, duration: 0.6, ease: 'expo.in', stagger: 0.02 }, 0.15)
          .to(q('.preloader__meta'), { autoAlpha: 0, duration: 0.4 }, 0.15)
          .add(() => markIntroDone(), 0.75)
          .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05, ease: 'expo.inOut' }, 0.55);
      });
    })();

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloader__center">
        <svg className="preloader__mark" viewBox="0 0 200 200" fill="none">
          <rect className="pl-light" x="70" y="70" width="60" height="60" />
          <path className="pl-outer" d="M20 20H180V180H20Z" />
          <path className="pl-diag" d="M20 20 70 70" />
          <path className="pl-diag" d="M180 20 130 70" />
          <path className="pl-diag" d="M180 180 130 130" />
          <path className="pl-diag" d="M20 180 70 130" />
          <path className="pl-inner" d="M70 70H130V130H70Z" />
        </svg>
        <div className="preloader__word">
          {LETTERS.map((l, i) => (
            <span className="preloader__mask" key={i}>
              <span className="preloader__letter">{l === ' ' ? ' ' : l}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="preloader__bottom">
        <span className="preloader__meta">{siteConfig.tagline}</span>
        <span className="preloader__meta preloader__count">
          <span className="preloader__count-num">000</span>
        </span>
      </div>
    </div>
  );
}
