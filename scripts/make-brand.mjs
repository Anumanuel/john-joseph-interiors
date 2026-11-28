/**
 * Brand assets — `node scripts/make-brand.mjs`
 *
 *  public/favicon.svg, public/apple-touch-icon.png, public/icon-512.png
 *  public/og-image.jpg                       link-preview image (1200×630)
 *  media/brand/                              logo kit for print / social / signage
 *
 * The monogram geometry comes from src/data/brand.js; text uses the real
 * Poppins font (rendered in local Chrome via Puppeteer).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { siteConfig } from '../src/data/siteConfig.js';
import { monogramSVG, BRAND_COLORS as C } from '../src/data/brand.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(root, ...p);
const kit = P('media', 'brand');
fs.mkdirSync(kit, { recursive: true });

// ---------- Monogram SVG/PNG variants ----------
const variants = {
  'jj-monogram-on-dark': { svg: monogramSVG({ letters: C.ivory, frame: C.bronze }), bg: C.charcoal },
  'jj-monogram-on-light': { svg: monogramSVG({ letters: C.charcoal, frame: C.bronze }), bg: C.ivory },
  'jj-monogram-tile': { svg: monogramSVG({ letters: C.charcoal, tile: C.bronze, withFrame: false }) },
};
for (const [name, v] of Object.entries(variants)) {
  fs.writeFileSync(path.join(kit, `${name}.svg`), v.svg);
  await sharp(Buffer.from(v.svg.replace(/width="64" height="64"/, 'width="1024" height="1024"'))).png().toFile(path.join(kit, `${name}.png`));
}

// Favicon + app icons: the solid bronze tile reads best at tiny sizes.
const tile = variants['jj-monogram-tile'].svg;
fs.writeFileSync(P('public', 'favicon.svg'), tile);
const tileOnDark = (size) =>
  sharp({ create: { width: size, height: size, channels: 4, background: C.charcoal } })
    .composite([{ input: Buffer.from(tile.replace(/width="64" height="64"/, `width="${Math.round(size * 0.86)}" height="${Math.round(size * 0.86)}"`)), gravity: 'center' }])
    .png();
await tileOnDark(180).toFile(P('public', 'apple-touch-icon.png'));
await tileOnDark(512).toFile(P('public', 'icon-512.png'));

// ---------- Lockups + OG image (need real Poppins) ----------
const b64 = (p) => fs.readFileSync(P(p)).toString('base64');
const font = (w, style = 'normal') => `node_modules/@fontsource/poppins/files/poppins-latin-${w}-${style}.woff2`;
const fontCss = `
@font-face{font-family:P;font-weight:300;src:url(data:font/woff2;base64,${b64(font(300))})}
@font-face{font-family:P;font-weight:300;font-style:italic;src:url(data:font/woff2;base64,${b64(font(300, 'italic'))})}
@font-face{font-family:P;font-weight:500;src:url(data:font/woff2;base64,${b64(font(500))})}
@font-face{font-family:P;font-weight:600;src:url(data:font/woff2;base64,${b64(font(600))})}
*{margin:0;box-sizing:border-box}`;

const lockupHtml = (bg, fg, sub, letters) => `<!doctype html><html><head><style>${fontCss}
body{background:${bg};font-family:P;display:inline-flex;align-items:center;gap:44px;padding:80px 96px}
.t{display:grid;gap:18px;line-height:1}
.n{color:${fg};font-weight:600;font-size:64px;letter-spacing:.24em}
.s{color:${sub};font-weight:500;font-size:22px;letter-spacing:.34em;text-transform:uppercase}
</style></head><body>${monogramSVG({ letters, frame: C.bronze, size: 190 })}<div class="t"><div class="n">JOHN JOSEPH</div><div class="s">${siteConfig.tagline.replace('&', '&amp;')}</div></div></body></html>`;

const hero = await sharp(P('media/enhanced/contemporary-linear-led-cove-ceiling.jpg')).resize(560).jpeg({ quality: 88 }).toBuffer();
const ogHtml = `<!doctype html><html><head><style>${fontCss}
body{width:1200px;height:630px;background:${C.charcoal};color:${C.ivory};font-family:P;display:flex;overflow:hidden}
.l{flex:1;padding:60px 56px 56px 72px;display:flex;flex-direction:column;justify-content:space-between}
.brand{display:flex;align-items:center;gap:18px}
.brand .t{display:grid;gap:8px;line-height:1}
.brand .n{font-weight:600;letter-spacing:.24em;font-size:21px}
.brand .s{font-weight:500;letter-spacing:.3em;font-size:10px;text-transform:uppercase;color:#A8A39A}
h1{font-weight:300;font-size:66px;line-height:1.04;letter-spacing:-.045em;text-wrap:balance}
h1 em{color:${C.bronze};font-style:italic}
h1 span{color:#A8A39A;display:block;text-wrap:balance}
.meta{font-weight:500;font-size:15px;letter-spacing:.22em;text-transform:uppercase;color:#A8A39A;display:flex;align-items:center;gap:14px}
.meta i{width:36px;height:1px;background:${C.bronze};display:block}
.r{width:440px;height:630px}
.r img{width:100%;height:100%;object-fit:cover;object-position:50% 25%}
</style></head><body>
<div class="l">
  <div class="brand">${monogramSVG({ size: 58 })}<div class="t"><div class="n">JOHN JOSEPH</div><div class="s">${siteConfig.tagline.replace('&', '&amp;')}</div></div></div>
  <h1>Spaces crafted with <em>detail.</em><span>Interiors designed to inspire.</span></h1>
  <div class="meta"><i></i>${siteConfig.location.locality} · ${siteConfig.location.town} · ${siteConfig.location.state}</div>
</div>
<div class="r"><img src="data:image/jpeg;base64,${hero.toString('base64')}"></div>
</body></html>`;

const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || chrome, headless: 'new' });
const page = await browser.newPage();
const shoot = async (html, opts) => {
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ type: 'png', omitBackground: false, ...opts });
};

await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await sharp(await shoot(ogHtml)).jpeg({ quality: 86, mozjpeg: true }).toFile(P('public', 'og-image.jpg'));

await page.setViewport({ width: 1600, height: 400, deviceScaleFactor: 1 });
for (const [name, args] of Object.entries({
  'jj-lockup-on-dark': [C.charcoal, C.ivory, '#A8A39A', C.ivory],
  'jj-lockup-on-light': [C.ivory, C.charcoal, '#6B665E', C.charcoal],
})) {
  await page.setContent(lockupHtml(...args), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const box = await page.evaluate(() => {
    const r = document.body.getBoundingClientRect();
    return { x: 0, y: 0, width: Math.ceil(r.width), height: Math.ceil(r.height) };
  });
  await page.screenshot({ path: path.join(kit, `${name}.png`), clip: box });
}
await browser.close();

fs.writeFileSync(
  path.join(kit, 'README.md'),
  `# JOHN JOSEPH — brand kit

**Monogram:** two J's with ball terminals; the second steps down like the levels of a tray ceiling,
framed by a square with corner lines (a ceiling seen in perspective).

| Colour | Hex | Use |
|---|---|---|
| Charcoal | ${C.charcoal} | backgrounds, text on light |
| Ivory | ${C.ivory} | text and letters on dark |
| Bronze | ${C.bronze} | frame, accents — use sparingly |

Typeface: **Poppins** — 600 for the name (letter-spacing ~0.24em), 500 uppercase for the descriptor, 300 for headlines.

Files:
- \`jj-monogram-on-dark.*\` — default mark (ivory letters, bronze frame) for dark backgrounds
- \`jj-monogram-on-light.*\` — charcoal letters for light backgrounds / print
- \`jj-monogram-tile.*\` — solid bronze tile: profile pictures, app icon, favicon, stamps
- \`jj-lockup-on-dark.png\`, \`jj-lockup-on-light.png\` — monogram + name + descriptor

Keep clear space around the mark of at least one quarter of its width. Don't stretch, recolour the letters bronze on bronze, or add effects.
Regenerate with \`node scripts/make-brand.mjs\`.
`
);
console.log('brand assets written: public/favicon.svg, apple-touch-icon.png, icon-512.png, og-image.jpg, media/brand/*');
