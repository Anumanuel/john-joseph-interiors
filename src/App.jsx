import { useEffect, useRef } from 'react';
import Preloader from './components/Preloader.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Marquee from './components/Marquee.jsx';
import About from './components/About.jsx';
import Services from './components/Services.jsx';
import Portfolio from './components/Portfolio.jsx';
import VisualBreak from './components/VisualBreak.jsx';
import Process from './components/Process.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import Cursor from './components/Cursor.jsx';
import { useScrollReveals } from './hooks/useScrollReveals.js';
import { initSmoothScroll, scrollToTarget, startScroll } from './lib/smoothScroll.js';

export default function App() {
  const mainRef = useRef(null);
  useScrollReveals(mainRef);

  useEffect(() => initSmoothScroll(), []);

  // In-page anchor links → smooth scroll + move focus for keyboard users.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const hash = a.getAttribute('href');
      if (hash === '#') return;
      const target = hash === '#top' ? document.getElementById('top') : document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      startScroll(); // a link inside the (scroll-locked) mobile menu must still scroll
      scrollToTarget(hash === '#top' ? 0 : target);
      target.focus?.({ preventScroll: true });
      window.dispatchEvent(new CustomEvent('jj:navigate', { detail: hash }));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Preloader />
      <Navbar />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Portfolio />
        <VisualBreak />
        <Process />
        <Contact />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}
