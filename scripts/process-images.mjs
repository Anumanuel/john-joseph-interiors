/**
 * Image pipeline — `npm run images`
 *
 *  media/originals/*.jpg      untouched backups (never written to)
 *  media/stock-source/*.jpg   downloaded stock photography (Pexels licence)
 *        │
 *        ├─► media/enhanced/<slug>.jpg         full-res colour-corrected masters
 *        ├─► public/images/work/<slug>-<w>.{avif,webp}
 *        ├─► public/images/stock/<slug>-<w>.{avif,webp}
 *        ├─► public/images/profile/john-joseph-profile-placeholder.{jpg,webp}
 *        └─► src/data/images.generated.json    (dimensions, colours, widths)
 *
 * Enhancements are deliberately conservative: white balance, exposure,
 * contrast, gentle saturation and sharpening, plus crops that only remove
 * borders/frames. Nothing is generated or invented.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(root, ...p);

// ---------------------------------------------------------------------------
// Per-photo settings
//   crop:   { left, top, width, height } in original pixels (borders only)
//   wb:     [r, g, b] channel multipliers (white balance)
//   con:    contrast around mid-grey (1 = unchanged)
//   exp:    brightness offset in 0–255 units
//   sat:    saturation multiplier
//   gamma:  >1 lifts shadows/mid-tones
//   sharp:  unsharp-mask sigma (0 = none)
// ---------------------------------------------------------------------------
const WORK = {
  'contemporary-linear-led-cove-ceiling': { con: 1.06, exp: -2, sat: 1.04, sharp: 0.6 },
  'pop-false-ceiling-panel-moulding-medallion': { con: 1.12, exp: 2, sat: 1.0, wb: [1.0, 1.0, 1.02], sharp: 0.8 },
  'tray-ceiling-crown-moulding-cove-light': { wb: [0.95, 0.99, 1.08], con: 1.14, exp: -10, sat: 0.96, sharp: 1.1 },
  'wall-mounted-prayer-unit-walnut-slats': { con: 1.07, exp: -3, sat: 1.04, sharp: 0.6 },
  'wooden-slat-marble-prayer-corner': { con: 1.08, exp: -2, sat: 1.05, wb: [1.0, 1.0, 1.01], sharp: 0.6 },
  'wooden-cross-amber-glass-inlay': { crop: { left: 22, top: 22, width: 692, height: 970 }, con: 1.08, exp: -2, sat: 1.05, sharp: 0.6 },
  'backlit-led-light-box-display': { crop: { left: 30, top: 400, width: 840, height: 880 }, con: 1.06, gamma: 1.08, sat: 1.0, sharp: 0.6 },
  'courtyard-garden-hanging-planters-pebbles': { crop: { left: 22, top: 18, width: 694, height: 1068 }, con: 1.07, exp: -3, sat: 1.06, sharp: 0.5 },
  'residential-lawn-garden-topiary-hedges': { con: 1.07, exp: -3, sat: 1.06, sharp: 0.5 },
  'natural-rock-waterfall-water-feature': { con: 1.06, exp: -2, sat: 1.04, sharp: 0.5 },
  'garden-granite-table-bench-seating': { con: 1.06, exp: -4, sat: 1.02, sharp: 0.5 },
  'hand-painted-bluebirds-wall-art': { con: 1.08, exp: -4, sat: 1.04, sharp: 0.6 },
  'red-rose-acrylic-painting': { con: 1.06, exp: -2, sat: 1.04, sharp: 0.8 },
  '3d-textured-landscape-wall-mural': { con: 1.14, exp: -4, sat: 1.1, sharp: 0.9 },
  'open-hands-painting-on-canvas': { crop: { left: 40, top: 14, width: 1004, height: 1186 }, con: 1.06, exp: -2, sat: 1.02, sharp: 0.8 },
  '3d-street-art-wall-mural': { con: 1.06, exp: -2, sat: 1.04, sharp: 0.5 },
  'pencil-portrait-sketch': { con: 1.18, exp: 4, sat: 0.0, sharp: 0.7 },
  // Kept in the backup but NOT published: carries another artist's watermark.
  '3d-relief-leaf-vine-wall-sculpture': { skip: true },
};

// Stock photos get a slightly darker, warmer, calmer grade so they sit
// quietly behind John's real work on the dark theme.
const STOCK = {
  'stock-interior-material-samples': { con: 1.02, exp: -16, sat: 0.85, wb: [1.03, 1.0, 0.95] },
  'stock-architect-hands-floor-plan': { con: 1.04, exp: -14, sat: 0.85, wb: [1.03, 1.0, 0.95] },
  'stock-craftsman-wall-finishing': { con: 1.05, exp: -12, sat: 0.8, wb: [1.03, 1.0, 0.95] },
  'stock-living-room-linear-ceiling-lights': { con: 1.04, exp: -8, sat: 0.9 },
  'stock-moody-interior-warm-cove-lighting': { con: 1.02, exp: 0, sat: 0.95 },
};

const WORK_WIDTHS = [480, 800, 1200, 1600];
const STOCK_WIDTHS = [640, 1024, 1600, 2000];

const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

async function enhance(src, o) {
  let img = sharp(src).rotate();
  if (o.crop) img = img.extract(o.crop);
  // Pass 1: white balance + exposure/contrast (linear per channel)
  const c = o.con ?? 1;
  const exp = o.exp ?? 0;
  const wb = o.wb ?? [1, 1, 1];
  img = img.linear(
    wb.map((m) => m * c),
    wb.map((m) => 128 * (1 - c) * m + exp)
  );
  let buf = await img.toColourspace('srgb').png().toBuffer();
  // Pass 2: saturation, gamma, sharpening
  let p2 = sharp(buf);
  if (o.sat !== undefined && o.sat !== 1) p2 = p2.modulate({ saturation: o.sat });
  if (o.gamma) p2 = p2.gamma(o.gamma);
  if (o.sharp) p2 = p2.sharpen({ sigma: o.sharp, m1: 0.6, m2: 2 });
  buf = await p2.png().toBuffer();
  return buf;
}

async function writeVariants(buf, slug, outDir, widths) {
  const meta = await sharp(buf).metadata();
  const sizes = [...new Set(widths.filter((w) => w < meta.width).concat(Math.min(meta.width, widths.at(-1))))].sort((a, b) => a - b);
  fs.mkdirSync(outDir, { recursive: true });
  for (const w of sizes) {
    const r = sharp(buf).resize({ width: w, withoutEnlargement: true });
    await r.clone().avif({ quality: 52, effort: 4 }).toFile(path.join(outDir, `${slug}-${w}.avif`));
    await r.clone().webp({ quality: 78, effort: 5 }).toFile(path.join(outDir, `${slug}-${w}.webp`));
  }
  const { dominant } = await sharp(buf).stats();
  // A darkened dominant colour is used as the loading placeholder.
  const color = hex(dominant.r * 0.45, dominant.g * 0.45, dominant.b * 0.45);
  return { w: meta.width, h: meta.height, color, widths: sizes };
}

async function profilePlaceholder() {
  const W = 1200, H = 1500;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%">
      <stop offset="0" stop-color="#2a2722"/>
      <stop offset="0.55" stop-color="#1a1917"/>
      <stop offset="1" stop-color="#121211"/>
    </radialGradient>
    <linearGradient id="fig" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a352e"/>
      <stop offset="1" stop-color="#211f1b"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#C4A477" stop-opacity="0.75"/>
      <stop offset="1" stop-color="#C4A477" stop-opacity="0.05"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <!-- architectural arch -->
  <path d="M250 1500 V560 A350 350 0 0 1 950 560 V1500" fill="none" stroke="#C4A477" stroke-opacity="0.18" stroke-width="2"/>
  <path d="M290 1500 V575 A310 310 0 0 1 910 575 V1500" fill="none" stroke="#F4F0E8" stroke-opacity="0.05" stroke-width="1.5"/>
  <!-- head & shoulders silhouette -->
  <g>
    <ellipse cx="600" cy="655" rx="128" ry="158" fill="url(#fig)"/>
    <path d="M548 780 C552 840 548 878 520 896 C470 922 380 930 300 975 C230 1015 196 1080 188 1170 L172 1500 H1028 L1012 1170 C1004 1080 970 1015 900 975 C820 930 730 922 680 896 C652 878 648 840 652 780 Z" fill="url(#fig)"/>
    <path d="M600 497 C530 497 472 562 472 655 C472 730 504 792 548 800" fill="none" stroke="url(#rim)" stroke-width="2.2"/>
    <path d="M520 896 C470 922 380 930 300 975 C230 1015 196 1080 188 1170 L172 1500" fill="none" stroke="url(#rim)" stroke-width="2.2"/>
  </g>
  <line x1="120" y1="1380" x2="1080" y2="1380" stroke="#F4F0E8" stroke-opacity="0.06"/>
</svg>`;
  let buf = await sharp(Buffer.from(svg)).png().toBuffer();
  // Fine film grain
  const noise = Buffer.alloc(W * H);
  for (let i = 0; i < noise.length; i++) noise[i] = 128 + Math.round((Math.random() - 0.5) * 22);
  const grain = await sharp(noise, { raw: { width: W, height: H, channels: 1 } }).toColourspace('srgb').png().toBuffer();
  buf = await sharp(buf).composite([{ input: grain, blend: 'soft-light' }]).png().toBuffer();
  const dir = P('public', 'images', 'profile');
  fs.mkdirSync(dir, { recursive: true });
  await sharp(buf).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(dir, 'john-joseph-profile-placeholder.jpg'));
  await sharp(buf).resize(800).webp({ quality: 80 }).toFile(path.join(dir, 'john-joseph-profile-placeholder.webp'));
}

// John's portrait for the About section (4:5). Crop trims a blurred passer-by
// and a phone at the left edge and the table edge at the bottom.
async function portrait() {
  const src = P('media', 'originals', 'john-joseph-portrait.jpg');
  if (!fs.existsSync(src)) return false;
  const buf = await enhance(src, { crop: { left: 180, top: 0, width: 1760, height: 2200 }, con: 1.03, exp: -2, sat: 0.97, sharp: 0.5 });
  const dir = P('public', 'images', 'profile');
  fs.mkdirSync(dir, { recursive: true });
  await sharp(buf).jpeg({ quality: 92, mozjpeg: true }).toFile(P('media', 'enhanced', 'john-joseph-portrait.jpg'));
  await sharp(buf).resize(1200, 1500).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(dir, 'john-joseph-portrait.jpg'));
  await sharp(buf).resize(1000, 1250).webp({ quality: 80 }).toFile(path.join(dir, 'john-joseph-portrait.webp'));
  return true;
}

const only = process.argv[2];
const manifest = {};
const manifestPath = P('src', 'data', 'images.generated.json');
if (only && fs.existsSync(manifestPath)) Object.assign(manifest, JSON.parse(fs.readFileSync(manifestPath, 'utf8')));

fs.mkdirSync(P('media', 'enhanced'), { recursive: true });
for (const [slug, o] of Object.entries(WORK)) {
  if (o.skip || (only && only !== slug)) continue;
  const buf = await enhance(P('media', 'originals', `${slug}.jpg`), o);
  await sharp(buf).jpeg({ quality: 92, mozjpeg: true }).toFile(P('media', 'enhanced', `${slug}.jpg`));
  manifest[slug] = { ...(await writeVariants(buf, slug, P('public', 'images', 'work'), WORK_WIDTHS)), dir: '/images/work' };
  console.log('work ', slug, manifest[slug].w + 'x' + manifest[slug].h);
}
for (const [slug, o] of Object.entries(STOCK)) {
  if (only && only !== slug) continue;
  const buf = await enhance(P('media', 'stock-source', `${slug}.jpg`), o);
  manifest[slug] = { ...(await writeVariants(buf, slug, P('public', 'images', 'stock'), STOCK_WIDTHS)), dir: '/images/stock' };
  console.log('stock', slug, manifest[slug].w + 'x' + manifest[slug].h);
}
if (!only || only === 'profile') {
  await profilePlaceholder();
  console.log('profile placeholder written');
}
if (!only || only === 'portrait') {
  if (await portrait()) console.log('portrait written');
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('manifest →', path.relative(root, manifestPath));
