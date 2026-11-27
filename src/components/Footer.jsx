import { useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap.js';
import { scrollToTarget } from '../lib/smoothScroll.js';
import { LogoMark, WhatsAppIcon } from './Icons.jsx';
import { siteConfig, telHref, whatsappHref } from '../data/siteConfig.js';
import { stockCredits } from '../data/services.js';

const GIANT = siteConfig.wordmark.split('');

export default function Footer() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top 85%', once: true } })
        .fromTo(q('.footer__line'), { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: 'expo.inOut' })
        .fromTo(q('.footer__reveal'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07 }, 0.2);
      gsap.fromTo(
        q('.footer__letter'),
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 1.4,
          ease: 'expo.out',
          stagger: 0.045,
          scrollTrigger: { trigger: q('.footer__giant')[0], start: 'top 98%', once: true },
        }
      );
    },
    { scope: root }
  );

  return (
    <footer className="footer" ref={root}>
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand footer__reveal">
            <LogoMark size={30} className="footer__mark" />
            <p>
              <strong>{siteConfig.wordmark}</strong>
              <span>{siteConfig.tagline}</span>
            </p>
          </div>

          <div className="footer__col footer__reveal">
            <h2 className="footer__h">Location</h2>
            <p>
              {siteConfig.location.locality}, {siteConfig.location.town}
              <br />
              {siteConfig.location.district}, {siteConfig.location.state}, {siteConfig.location.country}
            </p>
          </div>

          <div className="footer__col footer__reveal">
            <h2 className="footer__h">Contact</h2>
            <a href={telHref}>{siteConfig.phone.display}</a>
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="footer__wa">
              <WhatsAppIcon size={14} /> WhatsApp
            </a>
          </div>

          <nav className="footer__col footer__reveal" aria-label="Footer">
            <h2 className="footer__h">Explore</h2>
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#work">Work</a>
            <a href="#contact">Contact</a>
          </nav>

          <button type="button" className="to-top footer__reveal" onClick={() => scrollToTarget(0)} data-magnetic aria-label="Back to top">
            <span className="to-top__circle">
              <ArrowUp size={20} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span className="to-top__label">Back to top</span>
          </button>
        </div>
        <span className="footer__line" aria-hidden="true" />
      </div>

      <div className="footer__giant" aria-hidden="true">
        {GIANT.map((l, i) => (
          <span className="footer__mask" key={i}>
            <span className="footer__letter">{l === ' ' ? ' ' : l}</span>
          </span>
        ))}
      </div>

      <div className="container footer__bottom">
        <p>
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {siteConfig.fullName}. All rights reserved.
        </p>
        <p>
          Illustrative process &amp; background imagery via{' '}
          <a href={stockCredits.url} target="_blank" rel="noopener noreferrer">
            {stockCredits.source}
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
