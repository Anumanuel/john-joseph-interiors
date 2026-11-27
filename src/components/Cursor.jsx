import { useEffect, useRef } from 'react';
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/gsap.js';

/**
 * Desktop-only enhancements (mouse/trackpad):
 *  - a "View" bubble that follows the pointer over [data-cursor] elements
 *  - a subtle magnetic pull on [data-magnetic] buttons
 * The native cursor is never hidden except over portfolio images.
 */
export default function Cursor() {
  const ref = useRef(null);

  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    const el = ref.current;
    const label = el.querySelector('.cursor__label');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    let active = null;

    const onMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = e.target.closest ? e.target.closest('[data-cursor]') : null;
      if (t !== active) {
        active = t;
        if (t) label.textContent = t.dataset.cursor;
        el.classList.toggle('is-active', Boolean(t));
      }
    };
    const onLeave = () => {
      active = null;
      el.classList.remove('is-active');
    };

    // Magnetic buttons
    const onMagMove = (e) => {
      const b = e.currentTarget;
      const r = b.getBoundingClientRect();
      gsap.to(b, {
        x: (e.clientX - (r.left + r.width / 2)) * 0.22,
        y: (e.clientY - (r.top + r.height / 2)) * 0.3,
        duration: 0.5,
        ease: 'power3.out',
      });
    };
    const onMagLeave = (e) => gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.8, ease: 'expo.out' });
    const mags = [...document.querySelectorAll('[data-magnetic]')];
    mags.forEach((m) => {
      m.addEventListener('pointermove', onMagMove);
      m.addEventListener('pointerleave', onMagLeave);
    });

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      mags.forEach((m) => {
        m.removeEventListener('pointermove', onMagMove);
        m.removeEventListener('pointerleave', onMagLeave);
      });
    };
  }, []);

  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <span className="cursor__bubble">
        <span className="cursor__label">View</span>
      </span>
    </div>
  );
}
