import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { siteConfig } from './src/data/siteConfig.js';
import images from './src/data/images.generated.json';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// The site's sub-path (e.g. '/john-joseph-interiors/' on GitHub Pages) comes
// from siteConfig.seo.siteUrl, so changing the address is a one-line edit.
const basePath = siteConfig.seo.siteUrl ? new URL(siteConfig.seo.siteUrl + '/').pathname.replace(/\/+$/, '/') : '/';

/** Injects SEO tags + structured data from siteConfig into index.html. */
function siteMeta(pathBase) {
  return {
    name: 'site-meta',
    transformIndexHtml(html) {
      const { seo, location: loc } = siteConfig;
      const base = seo.siteUrl.replace(/\/$/, '');
      const abs = (p) => (base ? base + p : pathBase.replace(/\/$/, '') + p);
      const local = (p) => pathBase.replace(/\/$/, '') + p;

      const hero = images['contemporary-linear-led-cove-ceiling'];
      const heroSrcset = (fmt) => hero.widths.map((w) => `${local(`${hero.dir}/contemporary-linear-led-cove-ceiling-${w}.${fmt}`)} ${w}w`).join(', ');

      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'HomeAndConstructionBusiness',
        name: siteConfig.fullName,
        description: seo.description,
        telephone: siteConfig.phone.e164,
        email: siteConfig.email,
        image: abs(seo.ogImage),
        address: {
          '@type': 'PostalAddress',
          addressLocality: `${loc.locality}, ${loc.town}`,
          addressRegion: `${loc.district}, ${loc.state}`,
          addressCountry: loc.countryCode,
        },
        founder: { '@type': 'Person', name: siteConfig.name },
        ...(base ? { url: base + '/' } : {}),
      };

      const tags = [
        `<title>${esc(seo.title)}</title>`,
        `<meta name="description" content="${esc(seo.description)}" />`,
        `<meta name="author" content="${esc(siteConfig.name)}" />`,
        `<meta name="theme-color" content="${seo.themeColor}" />`,
        base
          ? `<link rel="canonical" href="${esc(base)}/" />`
          : `<!-- canonical: set siteConfig.seo.siteUrl to your domain to emit <link rel="canonical"> -->`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${esc(siteConfig.fullName)}" />`,
        `<meta property="og:title" content="${esc(seo.title)}" />`,
        `<meta property="og:description" content="${esc(seo.description)}" />`,
        `<meta property="og:image" content="${esc(abs(seo.ogImage))}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:locale" content="en_IN" />`,
        base ? `<meta property="og:url" content="${esc(base)}/" />` : '',
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(seo.title)}" />`,
        `<meta name="twitter:description" content="${esc(seo.description)}" />`,
        `<meta name="twitter:image" content="${esc(abs(seo.ogImage))}" />`,
        `<link rel="preload" as="image" type="image/avif" imagesrcset="${heroSrcset('avif')}" imagesizes="(min-width: 1024px) 40vw, 100vw" fetchpriority="high" />`,
        `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
      ].filter(Boolean);
      return html.replace('<!--site-meta-->', tags.join('\n    '));
    },
    buildStart() {
      if (!siteConfig.seo.siteUrl) {
        this.warn('siteConfig.seo.siteUrl is empty — canonical and absolute Open Graph URLs are omitted. Set it before deploying.');
      }
    },
  };
}

export default defineConfig(({ command, isPreview }) => {
  // dev server stays at '/', production build + `vite preview` use the deploy sub-path
  const base = command === 'build' || isPreview ? basePath : '/';
  return {
    base,
    plugins: [react(), siteMeta(base)],
    server: { port: 5173 },
    build: { target: 'es2020', cssCodeSplit: false },
    // Bundle GSAP into the SSR pre-render build (its plugin files are CJS in Node).
    ssr: { noExternal: ['gsap', '@gsap/react', 'lenis'] },
  };
});
