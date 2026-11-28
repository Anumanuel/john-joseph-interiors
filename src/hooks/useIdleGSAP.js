import { useGSAP } from '../lib/gsap.js';
import { onIntroDone } from '../lib/intro.js';

/** Run non-urgent work when the main thread is free (falls back to a timeout). */
export const whenIdle = (fn) =>
  typeof window !== 'undefined' && 'requestIdleCallback' in window
    ? window.requestIdleCallback(fn, { timeout: 1200 })
    : setTimeout(fn, 200);

/**
 * Like useGSAP, but for below-the-fold animation: the setup runs after the
 * intro has finished and the browser is idle, each in its own small task, so
 * first load stays responsive. `setup` may return a cleanup function.
 */
export function useIdleGSAP(setup, config) {
  useGSAP((context, contextSafe) => {
    let cancelled = false;
    let cleanup;
    const run = contextSafe(() => {
      if (!cancelled) cleanup = setup();
    });
    const off = onIntroDone(() => whenIdle(run));
    return () => {
      cancelled = true;
      off();
      if (typeof cleanup === 'function') cleanup();
    };
  }, config);
}
