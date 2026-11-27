// One-time: copies the supplied WhatsApp photos into media/originals/ under
// descriptive names. Files are copied byte-for-byte (never modified).
// Photos of private documents are deliberately NOT listed and never copied.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'media', 'originals');
fs.mkdirSync(outDir, { recursive: true });

const map = {
  'WhatsApp Image 2026-11-25 at 10.34.09 AM.jpeg': 'tray-ceiling-crown-moulding-cove-light.jpg',
  'WhatsApp Image 2026-11-25 at 10.34.16 AM.jpeg': 'pop-false-ceiling-panel-moulding-medallion.jpg',
  'WhatsApp Image 2026-11-25 at 10.34.17 AM.jpeg': 'contemporary-linear-led-cove-ceiling.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.52 AM (1).jpeg': 'courtyard-garden-hanging-planters-pebbles.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.52 AM (2).jpeg': 'residential-lawn-garden-topiary-hedges.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.52 AM.jpeg': 'natural-rock-waterfall-water-feature.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.53 AM (1).jpeg': '3d-relief-leaf-vine-wall-sculpture.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.53 AM (2).jpeg': 'wooden-slat-marble-prayer-corner.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.53 AM.jpeg': 'garden-granite-table-bench-seating.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.54 AM (1).jpeg': 'wooden-cross-amber-glass-inlay.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.54 AM (2).jpeg': 'backlit-led-light-box-display.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.54 AM.jpeg': 'wall-mounted-prayer-unit-walnut-slats.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.55 AM (1).jpeg': 'hand-painted-bluebirds-wall-art.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.55 AM (2).jpeg': 'red-rose-acrylic-painting.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.55 AM.jpeg': '3d-textured-landscape-wall-mural.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.56 AM (1).jpeg': 'open-hands-painting-on-canvas.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.56 AM (2).jpeg': '3d-street-art-wall-mural.jpg',
  'WhatsApp Image 2026-11-25 at 8.52.56 AM.jpeg': 'pencil-portrait-sketch.jpg',
};

const lines = ['# Original photographs (untouched backups)', '', 'Byte-for-byte copies of the supplied photos, renamed descriptively. Never edit these — the enhancement script reads from here and writes elsewhere.', '', '| Backup file | Original filename |', '|---|---|'];
for (const [src, dest] of Object.entries(map)) {
  const from = path.join(root, src);
  const to = path.join(outDir, dest);
  if (!fs.existsSync(from)) { console.warn('missing', src); continue; }
  if (!fs.existsSync(to)) fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL);
  lines.push(`| ${dest} | ${src} |`);
}
lines.push('', 'Not copied on purpose: two photos of an administrative registration document (contain bank/ID details). They must never be used on the website.');
fs.writeFileSync(path.join(outDir, 'README.md'), lines.join('\n') + '\n');
console.log('Backed up', Object.keys(map).length, 'photos to', outDir);
