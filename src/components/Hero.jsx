import { useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../lib/gsap.js';
import { onIntroDone } from '../lib/intro.js';
import Picture from './Picture.jsx';
import { siteConfig } from '../data/siteConfig.js';
import { projects } from '../data/projects.js';

const featured = projects[0];

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const nav = document.querySelector('[data-hero="nav"]');
      if (prefersReducedMotion()) {
        gsap.set([q('[data-hero-line]'), q('[data-hero]'), nav], { clearProps: 'all', autoAlpha: 1 });
        return;
      }

      const splits = q('[data-hero-line]').map((el) =>
        // aria 'none': lines keep whole words, so the real text stays readable
        // (an aria-label on a <span> is not allowed).
        SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'none' })
      );
      const lines = splits.flatMap((s) => s.lines);
      gsap.set(q('[data-hero-line]'), { visibility: 'visible' });
      gsap.set(lines, { yPercent: 115 });

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.fromTo(q('.hero__media'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }, 0)
        .fromTo(q('.hero__img'), { scale: 1.35 }, { scale: 1.08, duration: 2.4 }, 0.2)
        .to(lines, { yPercent: 0, duration: 1.4, stagger: 0.085 }, 0.35)
        .fromTo(nav, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 1.2 }, 0.5)
        .fromTo(q('[data-hero="fade"]'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.85)
        .fromTo(q('.hero__tag'), { autoAlpha: 0, y: 40, rotate: -2 }, { autoAlpha: 1, y: 0, rotate: 0, duration: 1.3 }, 1.25)
        .fromTo(q('.hero__rule'), { scaleY: 0 }, { scaleY: 1, duration: 1.6, ease: 'expo.inOut' }, 0.6)
        .add(() => {
          // gentle, endless float on the project tag
          gsap.to(q('.hero__tag-inner'), { y: -8, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        });

      const off = onIntroDone(() => tl.play());

      // Scroll: the image drifts and the copy eases away.
      gsap.to(q('.hero__img'), {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(q('.hero__content'), {
        yPercent: -12,
        autoAlpha: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });

      return () => off();
    },
    { scope: root }
  );

  return (
    <section className="hero" id="top" ref={root} tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero__visual">
        <div className="hero__media">
          <Picture
            slug={featured.image}
            alt={featured.alt}
            eager
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="hero__picture"
            imgClassName="hero__img"
          />
          <div className="hero__shade" aria-hidden="true" />
        </div>
        <span className="hero__rule" aria-hidden="true" />
        <a href="#work" className="hero__tag" aria-label={`See ${featured.title} and more work`}>
          <span className="hero__tag-inner">
            <span className="hero__tag-num">N°{featured.number}</span>
            <span className="hero__tag-text">
              <small>{featured.discipline}</small>
              <strong>{featured.title}</strong>
            </span>
            <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </span>
        </a>
      </div>

      <div className="hero__content">
        <p className="label hero__label" data-hero="fade">
          <span className="label__rule" aria-hidden="true" />
          Interior finishing · Decorative art · Landscaping
        </p>
        <h1 className="hero__title" id="hero-title">
          <span className="hero__line" data-hero-line>
            Spaces crafted with <em>detail.</em>
          </span>
          <span className="hero__line hero__line--muted" data-hero-line>
            Interiors designed to inspire.
          </span>
        </h1>
        <p className="hero__text" data-hero="fade">
          From contemporary ceiling designs and decorative wall finishes to custom artwork and outdoor spaces, bringing character
          and detail into every project.
        </p>
        <div className="hero__ctas" data-hero="fade">
          <a href="#work" className="btn btn--light" data-magnetic>
            <span>Explore Our Work</span>
            <span className="btn__icon" aria-hidden="true">
              <ArrowDown size={16} strokeWidth={1.6} />
            </span>
          </a>
          <a href="#contact" className="link-cta">
            <span className="link-cta__text">Let’s Discuss Your Project</span>
            <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="hero__bottom">
        <p className="hero__loc" data-hero="fade">
          <span className="pulse" aria-hidden="true" />
          <span>
            {siteConfig.location.locality} · {siteConfig.location.town} · {siteConfig.location.district}
          </span>
          <span className="hero__coords">{siteConfig.location.coordinatesLabel}</span>
        </p>
        <a href="#about" className="hero__scroll" data-hero="fade" aria-label="Scroll to About">
          <span>Scroll</span>
          <span className="hero__scroll-track" aria-hidden="true">
            <span className="hero__scroll-dot" />
          </span>
        </a>
      </div>
    </section>
  );
}
