import { useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { useIdleGSAP } from '../hooks/useIdleGSAP.js';
import { Asterisk } from './Icons.jsx';
import { expertise } from '../data/services.js';

/**
 * Seamless loop: two identical groups side by side; the track moves exactly
 * one group width (-50%) and repeats, so there is never a visible reset.
 * Scroll velocity speeds it up and flips its direction; hover slows it to a stop.
 */
export default function Marquee() {
  const root = useRef(null);
  const track = useRef(null);

  useIdleGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      const groupWidth = track.current.scrollWidth / 2;
      const pxPerSec = mobile ? 55 : 85;
      const tween = gsap.to(track.current, {
        xPercent: -50,
        ease: 'none',
        duration: groupWidth / pxPerSec,
        repeat: -1,
      });
      // Start far into the timeline so it can also run backwards indefinitely.
      tween.totalTime(tween.duration() * 500);

      let dir = 1;
      let hovering = false;
      const settle = gsap.delayedCall(0.18, () => {
        if (!hovering) gsap.to(tween, { timeScale: dir, duration: 1.2, ease: 'power2.out', overwrite: true });
      });
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          if (hovering) return;
          dir = self.direction;
          const boost = Math.min(Math.abs(self.getVelocity()) / 450, 4);
          gsap.to(tween, { timeScale: dir * (1 + boost), duration: 0.25, overwrite: true });
          settle.restart(true);
        },
      });

      const onEnter = () => {
        hovering = true;
        gsap.to(tween, { timeScale: 0, duration: 0.8, ease: 'power2.out', overwrite: true });
      };
      const onLeave = () => {
        hovering = false;
        gsap.to(tween, { timeScale: dir, duration: 0.8, ease: 'power2.in', overwrite: true });
      };
      const el = root.current;
      if (window.matchMedia('(hover: hover)').matches) {
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
      }
      return () => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      };
    },
    { scope: root }
  );

  return (
    <section className="marquee" ref={root} aria-label="Areas of expertise">
      <p className="sr-only">{expertise.join(', ')}</p>
      <div className="marquee__track" ref={track} aria-hidden="true">
        {[0, 1].map((g) => (
          <div className="marquee__group" key={g}>
            {expertise.map((item, i) => (
              <span className="marquee__item" key={i}>
                <span className={i % 2 ? 'marquee__word is-outline' : 'marquee__word'}>{item}</span>
                <Asterisk className="marquee__star" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
