import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { siteConfig } from './src/data/siteConfig.js';
import { projects } from './src/data/projects.js';
import { services } from './src/data/services.js';
import images from './src/data/images.generated.json';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The site's sub-path (if any) comes from siteConfig.seo.siteUrl, so changing
// the address is a one-line edit.
const basePath = siteConfig.seo.siteUrl ? new URL(siteConfig.seo.siteUrl + '/').pathname.replace(/\/+$/, '/') : '/';

const largestImage = (slug) => {
  const m = images[slug];
  return m ? `${m.dir}/${slug}-${m.widths.at(-1)}.webp` : null;
};

/**
 * SEO: injects meta tags + JSON-LD into index.html and emits sitemap.xml and
 * robots.txt — all generated from siteConfig / projects / services.
 */
function seoPlugin(pathBase) {
  let isSsrBuild = false;
  const { seo, location: loc } = siteConfig;
  const origin = seo.siteUrl.replace(/\/$/, '');
  const abs = (p) => (origin ? origin + p : pathBase.replace(/\/$/, '') + p);
  const local = (p) => pathBase.replace(/\/$/, '') + p;
  const home = origin ? origin + '/' : '/';

  function jsonLd() {
    const id = (frag) => `${home}#${frag}`;
    const address = {
      '@type': 'PostalAddress',
      addressLocality: `${loc.locality}, ${loc.town}`,
      addressRegion: `${loc.district}, ${loc.state}`,
      addressCountry: loc.countryCode,
    };
    const portrait = abs(siteConfig.profilePhoto.src);
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': id('website'),
          url: home,
          name: siteConfig.fullName,
          inLanguage: 'en-IN',
          publisher: { '@id': id('business') },
        },
        {
          '@type': 'WebPage',
          '@id': id('webpage'),
          url: home,
          name: seo.title,
          description: seo.description,
          inLanguage: 'en-IN',
          isPartOf: { '@id': id('website') },
          about: { '@id': id('business') },
          primaryImageOfPage: { '@type': 'ImageObject', url: abs(seo.ogImage), width: 1200, height: 630 },
        },
        {
          '@type': 'HomeAndConstructionBusiness',
          '@id': id('business'),
          name: siteConfig.fullName,
          alternateName: siteConfig.name,
          description: seo.description,
          url: home,
          logo: { '@type': 'ImageObject', url: abs('/icon-512.png'), width: 512, height: 512 },
          image: [abs(seo.ogImage), portrait, ...projects.slice(0, 6).map((p) => abs(largestImage(p.image)))],
          telephone: siteConfig.phone.e164,
          email: siteConfig.email,
          address,
          founder: { '@id': id('john') },
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Services',
            itemListElement: services.map((s) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: s.title, description: s.description },
            })),
          },
          knowsAbout: ['False ceiling design', 'POP ceiling work', 'Cove and linear LED lighting', 'Wall finishing', 'Prayer room interiors', 'Landscaping', 'Wall murals', 'Hand-painted wall art'],
        },
        {
          '@type': 'Person',
          '@id': id('john'),
          name: siteConfig.name,
          jobTitle: 'Interior finishing & decorative works professional',
          image: portrait,
          worksFor: { '@id': id('business') },
          address,
        },
      ],
    };
  }

  return {
    name: 'seo',
    configResolved(config) {
      isSsrBuild = Boolean(config.build.ssr);
    },
    buildStart() {
      if (!origin) this.warn('siteConfig.seo.siteUrl is empty — canonical, sitemap and absolute Open Graph URLs are omitted.');
    },
    transformIndexHtml(html) {
      const hero = images['contemporary-linear-led-cove-ceiling'];
      const heroSrcset = (fmt) =>
        hero.widths.map((w) => `${local(`${hero.dir}/contemporary-linear-led-cove-ceiling-${w}.${fmt}`)} ${w}w`).join(', ');

      const tags = [
        `<title>${esc(seo.title)}</title>`,
        `<meta name="description" content="${esc(seo.description)}" />`,
        `<meta name="author" content="${esc(siteConfig.name)}" />`,
        `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
        `<meta name="theme-color" content="${seo.themeColor}" />`,
        `<meta name="geo.region" content="IN-KL" />`,
        `<meta name="geo.placename" content="${esc(`${loc.locality}, ${loc.town}, ${loc.district}`)}" />`,
        seo.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(seo.googleSiteVerification)}" />` : '',
        seo.bingSiteVerification ? `<meta name="msvalidate.01" content="${esc(seo.bingSiteVerification)}" />` : '',
        origin ? `<link rel="canonical" href="${esc(home)}" />` : '',
        `<link rel="sitemap" type="application/xml" href="${local('/sitemap.xml')}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${esc(siteConfig.fullName)}" />`,
        `<meta property="og:title" content="${esc(seo.title)}" />`,
        `<meta property="og:description" content="${esc(seo.description)}" />`,
        `<meta property="og:image" content="${esc(abs(seo.ogImage))}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${esc(seo.ogImageAlt)}" />`,
        `<meta property="og:locale" content="en_IN" />`,
        origin ? `<meta property="og:url" content="${esc(home)}" />` : '',
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(seo.title)}" />`,
        `<meta name="twitter:description" content="${esc(seo.description)}" />`,
        `<meta name="twitter:image" content="${esc(abs(seo.ogImage))}" />`,
        `<meta name="twitter:image:alt" content="${esc(seo.ogImageAlt)}" />`,
        `<link rel="preload" as="image" type="image/avif" imagesrcset="${heroSrcset('avif')}" imagesizes="(min-width: 1024px) 40vw, 100vw" fetchpriority="high" />`,
        `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`,
      ].filter(Boolean);
      return html.replace('<!--site-meta-->', tags.join('\n    '));
    },
    generateBundle() {
      if (isSsrBuild) return;
      const today = new Date().toISOString().slice(0, 10);
      const imgs = [
        abs(largestImage('contemporary-linear-led-cove-ceiling')),
        abs(siteConfig.profilePhoto.src),
        ...projects.map((p) => abs(largestImage(p.image))),
      ].filter((v, i, a) => v && a.indexOf(v) === i);
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${esc(home)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
${imgs.map((u) => `    <image:image><image:loc>${esc(u)}</image:loc></image:image>`).join('\n')}
  </url>
</urlset>
`;
      const robots = `User-agent: *\nAllow: /\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`;
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
  };
}

export default defineConfig(({ command, isPreview }) => {
  // dev server stays at '/', production build + `vite preview` use the deploy base path
  const base = command === 'build' || isPreview ? basePath : '/';
  return {
    base,
    plugins: [react(), seoPlugin(base)],
    server: { port: 5173 },
    build: { target: 'es2020', cssCodeSplit: false },
    // Bundle GSAP into the SSR pre-render build (its plugin files are CJS in Node).
    ssr: { noExternal: ['gsap', '@gsap/react', 'lenis'] },
  };
});
