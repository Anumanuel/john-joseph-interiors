import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap.js';

let lenis = null;

/** Starts Lenis (desktop + touch keep native touch scrolling) and wires it to GSAP. */
export function initSmoothScroll() {
  if (prefersReducedMotion() || lenis) return () => {};
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
  });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis && lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  document.documentElement.classList.add('lenis');
  window.__lenis = lenis; // handy for debugging / automated screenshots
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
    document.documentElement.classList.remove('lenis');
  };
}

export function scrollToTarget(target, { offset = 0, immediate = false } = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (target !== 0 && !el) return;
  if (lenis) {
    lenis.scrollTo(target === 0 ? 0 : el, { offset, immediate, duration: 1.6 });
  } else {
    const top = target === 0 ? 0 : el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: prefersReducedMotion() || immediate ? 'auto' : 'smooth' });
  }
}

export const stopScroll = () => {
  lenis?.stop();
  document.documentElement.classList.add('scroll-locked');
};
export const startScroll = () => {
  lenis?.start();
  document.documentElement.classList.remove('scroll-locked');
};
