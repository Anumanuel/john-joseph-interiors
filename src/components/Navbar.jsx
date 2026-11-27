import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap.js';
import { stopScroll, startScroll } from '../lib/smoothScroll.js';
import { LogoMark, Wordmark, WhatsAppIcon } from './Icons.jsx';
import { siteConfig, telHref, whatsappHref, locationFull } from '../data/siteConfig.js';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const tlRef = useRef(null);

  // Scroll state + active section tracking.
  useGSAP(() => {
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        setScrolled(y > 40);
        setHidden(y > 480 && self.direction === 1);
      },
    });
    LINKS.forEach(({ id }) => {
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (self.isActive) setActive(id);
          else setActive((cur) => (cur === id ? null : cur));
        },
      });
    });
  });

  // Mobile menu timeline.
  useGSAP(
    () => {
      const el = menuRef.current;
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.inOut' } });
      tl.set(el, { visibility: 'visible' })
        .fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 })
        .fromTo(q('.menu__link-inner'), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.06 }, 0.35)
        .fromTo(q('.menu__foot > *'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.55);
      tlRef.current = tl;
    },
    { scope: menuRef }
  );

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (open) {
      stopScroll();
      if (prefersReducedMotion()) tl.progress(1);
      else tl.timeScale(1).play();
      const first = menuRef.current.querySelector('a');
      setTimeout(() => first?.focus(), 300);
    } else {
      if (tl.progress() > 0) {
        if (prefersReducedMotion()) tl.progress(0);
        else tl.timeScale(1.6).reverse();
      }
      startScroll();
    }
  }, [open]);

  // Close on Escape, on in-page navigation, and when resizing to desktop.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === 'Tab' && open) {
        const f = [toggleRef.current, ...menuRef.current.querySelectorAll('a')];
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
    const onNav = () => setOpen(false);
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('jj:navigate', onNav);
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('jj:navigate', onNav);
      mq.removeEventListener('change', onMq);
    };
  }, [open]);

  const cls = ['nav', scrolled && 'is-scrolled', hidden && !open && 'is-hidden', open && 'is-open'].filter(Boolean).join(' ');

  return (
    <>
      <header className={cls}>
        <div className="nav__inner" data-hero="nav">
          <a href="#top" className="nav__brand" aria-label={`${siteConfig.fullName} — back to top`}>
            <LogoMark className="nav__mark" />
            <Wordmark />
          </a>
          <nav className="nav__links" aria-label="Primary">
            <ul>
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} className={active === l.id ? 'is-active' : undefined} aria-current={active === l.id ? 'location' : undefined}>
                    <span className="roll">
                      <span>{l.label}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href="#contact" className="nav__cta">
            <span className="roll">
              <span>Let’s talk</span>
            </span>
            <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="nav__toggle-label" aria-hidden="true">
              {open ? 'Close' : 'Menu'}
            </span>
            <span className="nav__burger" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      <div id="mobile-menu" className="menu" ref={menuRef} aria-hidden={!open} role="dialog" aria-modal="true" aria-label="Site menu">
        <nav className="menu__nav" aria-label="Mobile">
          <ul>
            {LINKS.map((l, i) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className="menu__link" tabIndex={open ? 0 : -1}>
                  <span className="menu__link-inner">
                    <span className="menu__num">0{i + 1}</span>
                    {l.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__foot">
          <a href={telHref} tabIndex={open ? 0 : -1}>
            {siteConfig.phone.display}
          </a>
          <a href={`mailto:${siteConfig.email}`} tabIndex={open ? 0 : -1}>
            {siteConfig.email}
          </a>
          <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="menu__wa" tabIndex={open ? 0 : -1}>
            <WhatsAppIcon size={16} /> WhatsApp
          </a>
          <p>{locationFull}</p>
        </div>
      </div>
    </>
  );
}
