# John Joseph — Interior & Decorative Works

A single-page portfolio website for John Joseph (Muriyad, Irinjalakuda, Thrissur, Kerala).
Dark, editorial design; React + Vite, GSAP (ScrollTrigger, SplitText, Flip, DrawSVG) and Lenis smooth scrolling.
The page is pre-rendered to static HTML at build time, so it loads fast, is fully indexable,
and still shows every section if JavaScript fails.

## Quick start

Requires Node.js 18.17+.

```bash
npm install
npm run dev        # http://localhost:5173 (live reload)
npm run build      # production build → dist/ (pre-rendered)
npm run preview    # serve dist/ at http://localhost:4173
```

## Editing content

| What | Where |
|---|---|
| Phone, email, WhatsApp, location, experience, SEO title/description, domain | `src/data/siteConfig.js` |
| Portfolio items (titles, descriptions, categories, order, hide/show) | `src/data/projects.js` |
| Services, marquee words, process steps | `src/data/services.js` |
| Colours, spacing, typography | `src/styles/global.css` (`:root` variables) |

Everything — including the `<head>` SEO tags and JSON-LD structured data — reads from `siteConfig.js`.

### Live site & domain

The site is live at **https://anumanuel.github.io/john-joseph-interiors/** (GitHub Pages).

`siteConfig.seo.siteUrl` holds that address. It drives the canonical URL, Open Graph URLs, structured data
**and the build's base path** (`/john-joseph-interiors/`). If you move to a custom domain, change only that
value (e.g. `'https://www.johnjoseph.in'`) and redeploy.

### Still to do

1. **Replace the profile photo**: overwrite
   `public/images/profile/john-joseph-profile-placeholder.jpg` (and the `.webp` next to it, or delete the
   `webp` line in `siteConfig.profilePhoto`). Use a 4:5 portrait, about 1200×1500 px.
2. **Optional — direct form delivery**: by default the enquiry form opens WhatsApp with the message
   pre-filled (the visitor presses send). To receive enquiries by email instead, create a free form endpoint
   (e.g. Formspree) and put its URL in `siteConfig.form.endpoint`. The site only shows "received" when that
   service confirms it.

## Images

```
media/originals/      untouched backups of the supplied photos (renamed; mapping in README.md there)
media/enhanced/       full-resolution colour-corrected versions (JPEG) — reusable for social media etc.
media/stock-source/   downloaded Pexels photos + CREDITS.md
public/images/work/   optimised AVIF + WebP, several widths (generated)
public/images/stock/  optimised stock (generated)
public/images/profile/ profile placeholder
public/og-image.jpg   link-preview image (1200×630)
```

- `npm run images` re-runs the enhancement + optimisation pipeline (`scripts/process-images.mjs`).
  Per-photo adjustments (crop, white balance, exposure, contrast, saturation, sharpening) are listed at the
  top of that script. Adjustments are conservative — nothing is generated or invented.
- To add a project photo: copy it into `media/originals/<descriptive-name>.jpg`, add a line to `WORK` in the
  script, run `npm run images`, then add an entry to `src/data/projects.js`.
- `node scripts/make-og.mjs` regenerates the Open Graph image.

### Photos deliberately not used

- Two photos of an Udyam registration document (bank account, IFSC, PAN). They were not copied into the
  project folders and are excluded from git via `.gitignore`. Consider deleting them from this folder.
- `3d-relief-leaf-vine-wall-sculpture.jpg` carries another artist's watermark (`@zohrejalalart`). It is kept in
  the backup but hidden (`hidden: true` in `projects.js`). Only show it if it is confirmed as John's work —
  and use an unwatermarked photo.

## Deploying

**GitHub Pages (current setup):** commit your changes, then run

```bash
npm run deploy
```

This builds the site and force-pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves.
Changes appear at the live link within a minute or two.

The output in `dist/` is a plain static site, so it can also be hosted elsewhere (set `siteUrl` to match):

- **Netlify**: build command `npm run build`, publish directory `dist`.
- **Vercel**: framework preset "Vite", build `npm run build`, output `dist`.
- **Cloudflare Pages**: build `npm run build`, output `dist`.
- **Any web host / cPanel**: run `npm run build` locally and upload the *contents* of `dist/`.

## Quality checks

`scripts/screenshots.mjs` captures every section at six viewport sizes with local Chrome and reports
console errors and horizontal overflow:

```bash
npm run preview            # in one terminal
npm run shots              # in another → .screenshots/
```

## Accessibility & motion

- Respects `prefers-reduced-motion` (no smooth scroll, no intro, content shown immediately).
- The intro plays once per browser session.
- Animations never hide content permanently: initial hidden states apply only once JavaScript is running,
  and a fail-safe reveals everything if scripts don't start.
- Keyboard: skip link, visible focus, focus-trapped menu and lightbox (arrows / Esc), labelled controls.

## Structure

```
src/
  components/  Preloader, Navbar, Hero, Marquee, About, Services, Portfolio, Lightbox,
               VisualBreak, Process, Contact, Footer, Cursor, Picture, Icons
  data/        siteConfig.js, projects.js, services.js, images.generated.json
  hooks/       useScrollReveals.js (declarative data-reveal / data-split / data-parallax)
  lib/         gsap.js, smoothScroll.js, intro.js
  styles/      global.css, animations.css
  App.jsx, main.jsx, entry-server.jsx
scripts/       process-images, prerender, make-og, screenshots, backup-originals
```
