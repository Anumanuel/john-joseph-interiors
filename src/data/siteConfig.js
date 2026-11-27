/**
 * ─────────────────────────────────────────────────────────────────────────
 *  SITE CONFIGURATION — the single place to edit business details.
 *  Everything on the page (contact links, footer, SEO tags, structured
 *  data) reads from here, including the <head> tags in index.html.
 * ─────────────────────────────────────────────────────────────────────────
 */
export const siteConfig = {
  name: 'John Joseph',
  wordmark: 'JOHN JOSEPH',
  tagline: 'Interior & Decorative Works',
  fullName: 'John Joseph — Interior & Decorative Works',

  email: 'machanjohn333@gmail.com',
  phone: {
    display: '+91 9747333710', // how the number is shown
    e164: '+919747333710', // used for tel: links
  },
  // WhatsApp number in international format, digits only (no + or spaces).
  whatsapp: '919747333710',

  location: {
    locality: 'Muriyad',
    town: 'Irinjalakuda',
    district: 'Thrissur',
    state: 'Kerala',
    country: 'India',
    countryCode: 'IN',
    // Approximate, regional coordinates shown as a design detail in the hero.
    coordinatesLabel: '10.3° N · 76.2° E',
  },

  // As provided. Shown in the About section.
  experiencePeriod: 'May 2025 – 2026',

  // Profile photo. To use John's real portrait, replace the file at this
  // path (keep a 4:5 portrait crop, ~1200×1500) or point `src` elsewhere.
  profilePhoto: {
    src: '/images/profile/john-joseph-profile-placeholder.jpg',
    webp: '/images/profile/john-joseph-profile-placeholder.webp',
    alt: 'Portrait of John Joseph',
  },

  /**
   * Enquiry form delivery.
   *  - Leave `endpoint` empty: the form opens WhatsApp with the enquiry
   *    pre-filled (the visitor presses send). Nothing is sent silently.
   *  - Set `endpoint` to a form service URL (e.g. Formspree:
   *    https://formspree.io/f/xxxxxx) to submit directly. Success is only
   *    shown when that service confirms receipt.
   */
  form: {
    endpoint: '',
  },

  seo: {
    // The live address (no trailing slash). Canonical + Open Graph URLs use
    // it, and its path ('/john-joseph-interiors') becomes the build's base
    // path. With a custom domain, change it to e.g. 'https://www.johnjoseph.in'.
    siteUrl: 'https://anumanuel.github.io/john-joseph-interiors',
    title: 'John Joseph — Interior & Decorative Works | Irinjalakuda, Thrissur',
    description:
      'Ceiling designs, decorative wall finishes, prayer rooms, landscaping and hand-painted wall art by John Joseph in Muriyad, Irinjalakuda, Thrissur, Kerala.',
    ogImage: '/og-image.jpg',
    themeColor: '#10100F',
  },
};

/** Prefixes a root-relative public path ('/images/…') with the deploy base path. */
export const withBase = (p) => {
  const base = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
  return base.replace(/\/$/, '') + p;
};

export const telHref = `tel:${siteConfig.phone.e164}`;
export const mailHref = (subject = 'Project enquiry', body = '') =>
  `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
export const whatsappHref = (text = "Hello John, I'd like to discuss a project.") =>
  `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(text)}`;
export const locationShort = `${siteConfig.location.locality}, ${siteConfig.location.town}`;
export const locationFull = `${siteConfig.location.locality}, ${siteConfig.location.town}, ${siteConfig.location.district}, ${siteConfig.location.state}`;
