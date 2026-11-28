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

The site is live at **https://john-joseph-interiors.vercel.app** (Vercel, connected to this GitHub repo).

`siteConfig.seo.siteUrl` holds that address. It drives the canonical URL, Open Graph URLs, structured data
and the build's base path (any path in the URL). For a custom domain, add it in the Vercel dashboard
(Project → Settings → Domains), change `siteUrl` to it (e.g. `'https://www.johnjoseph.in'`) and push.

### Optional

- **Direct form delivery**: by default the enquiry form opens WhatsApp with the message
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
public/images/profile/ John's portrait (from media/originals/john-joseph-portrait.jpg)
public/og-image.jpg   link-preview image (1200×630)
media/brand/          logo kit: JJ monogram (SVG/PNG, dark/light/tile), lockups, colours — see README there
```

- `npm run images` re-runs the enhancement + optimisation pipeline (`scripts/process-images.mjs`).
  Per-photo adjustments (crop, white balance, exposure, contrast, saturation, sharpening) are listed at the
  top of that script. Adjustments are conservative — nothing is generated or invented.
- To add a project photo: copy it into `media/originals/<descriptive-name>.jpg`, add a line to `WORK` in the
  script, run `npm run images`, then add an entry to `src/data/projects.js`.
- To change the portrait: replace `media/originals/john-joseph-portrait.jpg`, adjust the crop in `portrait()`
  inside the script if needed, and run `node scripts/process-images.mjs portrait`.
- `node scripts/make-brand.mjs` regenerates the favicon, app icons, Open Graph image and the brand kit from
  the monogram geometry in `src/data/brand.js`.

## Brand

The logo is a **JJ monogram**: two J's with ball terminals, the second stepped down like the levels of a
tray ceiling, inside a square frame whose corner lines echo a ceiling seen in perspective. It appears in the
navigation and footer lockups, is drawn line by line in the intro, and the solid bronze tile is used as the
favicon/app icon. Colours: charcoal `#10100F`, ivory `#F4F0E8`, bronze `#C4A477`; typeface Poppins.

### Photos deliberately not used

- Two photos of an Udyam registration document (bank account, IFSC, PAN). They were not copied into the
  project folders and are excluded from git via `.gitignore`. Consider deleting them from this folder.
- `3d-relief-leaf-vine-wall-sculpture.jpg` carries another artist's watermark (`@zohrejalalart`). It is kept in
  the backup but hidden (`hidden: true` in `projects.js`). Only show it if it is confirmed as John's work —
  and use an unwatermarked photo.

## Deploying

**Vercel (current setup):** the Vercel project is connected to the GitHub repo, so

```bash
git push
```

to `main` deploys automatically (build settings live in `vercel.json`). Branches/pull requests get preview
URLs. `npm run deploy` does a manual production deploy from this machine (after `npx vercel login`).
`.vercelignore` keeps raw photos and `media/` from being uploaded.

The old GitHub Pages address (`anumanuel.github.io/john-joseph-interiors`) now redirects to the Vercel site.

The output in `dist/` is a plain static site, so it can also be hosted elsewhere (set `siteUrl` to match):

- **Netlify**: build command `npm run build`, publish directory `dist`.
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
  data/        siteConfig.js, projects.js, services.js, brand.js, images.generated.json
  hooks/       useScrollReveals.js (declarative data-reveal / data-split / data-parallax)
  lib/         gsap.js, smoothScroll.js, intro.js
  styles/      global.css, animations.css
  App.jsx, main.jsx, entry-server.jsx
scripts/       process-images, prerender, make-brand, screenshots, deploy, backup-originals
```
