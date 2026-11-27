import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import Picture from './Picture.jsx';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';
import { stopScroll, startScroll } from '../lib/smoothScroll.js';

const CATEGORY = { ceilings: 'Ceilings', interiors: 'Interiors', art: 'Decorative Art', landscaping: 'Landscaping' };

export default function Lightbox({ items, index, onChange, onClose }) {
  const open = index !== null && index !== undefined && items[index];
  if (!open || typeof document === 'undefined') return null;
  return createPortal(<LightboxDialog items={items} index={index} onChange={onChange} onClose={onClose} />, document.body);
}

function LightboxDialog({ items, index, onChange, onClose }) {
  const root = useRef(null);
  const closeBtn = useRef(null);
  const returnFocus = useRef(typeof document !== 'undefined' ? document.activeElement : null);
  const closing = useRef(false);
  const item = items[index];
  const total = items.length;

  const go = useCallback((d) => onChange((index + d + total) % total), [index, total, onChange]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const done = () => {
      startScroll();
      onClose();
      returnFocus.current?.focus?.({ preventScroll: true });
    };
    if (prefersReducedMotion()) return done();
    gsap.to(root.current, { autoAlpha: 0, duration: 0.45, ease: 'power2.inOut', onComplete: done });
  }, [onClose]);

  // Open animation + scroll lock.
  useEffect(() => {
    stopScroll();
    closeBtn.current?.focus({ preventScroll: true });
    if (!prefersReducedMotion()) {
      const q = gsap.utils.selector(root);
      // opacity (not autoAlpha): visibility:hidden would drop focus from the close button
      gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
      gsap.fromTo(q('.lightbox__chrome'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', delay: 0.2, stagger: 0.05 });
    }
    return () => startScroll();
  }, []);

  // Image change animation.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const fig = root.current.querySelector('.lightbox__figure');
    gsap.fromTo(fig, { opacity: 0, scale: 0.965 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' });
  }, [index]);

  // Keyboard: arrows, Escape, focus trap.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab') {
        const f = [...root.current.querySelectorAll('button')];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, close]);

  // Swipe on touch screens.
  const start = useRef(null);
  const onPointerDown = (e) => (start.current = { x: e.clientX, y: e.clientY });
  const onPointerUp = (e) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };

  return (
    <div
      className="lightbox"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} — image ${index + 1} of ${total}`}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="lightbox__top lightbox__chrome">
        <span className="lightbox__count">
          {String(index + 1).padStart(2, '0')} <span>/ {String(total).padStart(2, '0')}</span>
        </span>
        <button ref={closeBtn} type="button" className="icon-btn" onClick={close} aria-label="Close full-screen view">
          <X size={20} strokeWidth={1.5} />
        </button>
      </div>

      <div className="lightbox__stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onClick={(e) => e.target === e.currentTarget && close()}>
        <figure className="lightbox__figure" key={item.id}>
          <Picture slug={item.image} alt={item.alt} sizes="100vw" eager className="lightbox__picture" draggable={false} />
        </figure>
      </div>

      <div className="lightbox__bottom lightbox__chrome">
        <div className="lightbox__caption">
          <p className="lightbox__meta">
            N°{item.number} · {CATEGORY[item.category]} · {item.discipline}
          </p>
          <h3 className="lightbox__title">{item.title}</h3>
          <p className="lightbox__desc">{item.description}</p>
        </div>
        {total > 1 && (
          <div className="lightbox__nav">
            <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label="Previous image">
              <ArrowLeft size={20} strokeWidth={1.5} />
            </button>
            <button type="button" className="icon-btn" onClick={() => go(1)} aria-label="Next image">
              <ArrowRight size={20} strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
