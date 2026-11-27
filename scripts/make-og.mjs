/**
 * Renders public/og-image.jpg (1200×630) for link previews, using the real
 * Poppins font and the enhanced hero photograph. Run: node scripts/make-og.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { siteConfig } from '../src/data/siteConfig.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b64 = (p) => fs.readFileSync(path.join(root, p)).toString('base64');
const font = (w, style = 'normal') => `node_modules/@fontsource/poppins/files/poppins-latin-${w}-${style}.woff2`;
const hero = await sharp(path.join(root, 'media/enhanced/contemporary-linear-led-cove-ceiling.jpg')).resize(560).jpeg({ quality: 88 }).toBuffer();

const html = `<!doctype html><html><head><style>
@font-face{font-family:P;font-weight:300;src:url(data:font/woff2;base64,${b64(font(300))})}
@font-face{font-family:P;font-weight:300;font-style:italic;src:url(data:font/woff2;base64,${b64(font(300, 'italic'))})}
@font-face{font-family:P;font-weight:500;src:url(data:font/woff2;base64,${b64(font(500))})}
@font-face{font-family:P;font-weight:600;src:url(data:font/woff2;base64,${b64(font(600))})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#10100F;color:#F4F0E8;font-family:P;display:flex;overflow:hidden}
.l{flex:1;padding:64px 56px 56px 72px;display:flex;flex-direction:column;justify-content:space-between}
.brand{display:flex;align-items:center;gap:14px;font-weight:600;letter-spacing:.2em;font-size:20px}
.brand b{color:#C4A477}
h1{font-weight:300;font-size:66px;line-height:1.04;letter-spacing:-.045em}
h1>*,h1{text-wrap:balance}
h1 em{color:#C4A477;font-style:italic}
h1 span{color:#A8A39A;display:block}
.meta{font-weight:500;font-size:15px;letter-spacing:.22em;text-transform:uppercase;color:#A8A39A;display:flex;align-items:center;gap:14px}
.meta i{width:36px;height:1px;background:#C4A477;display:block}
.r{width:440px;height:630px;position:relative}
.r img{width:100%;height:100%;object-fit:cover;object-position:50% 25%}
</style></head><body>
<div class="l">
  <div class="brand"><svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="#C4A477" stroke-width="1.6"><rect x="1.8" y="1.8" width="28.4" height="28.4"/><rect x="10.5" y="10.5" width="11" height="11"/><path d="M1.8 1.8 10.5 10.5M30.2 1.8 21.5 10.5M30.2 30.2 21.5 21.5M1.8 30.2 10.5 21.5"/></svg><span>JOHN JOSEPH<b>.</b></span></div>
  <h1>Spaces crafted with <em>detail.</em><span>Interiors designed to inspire.</span></h1>
  <div class="meta"><i></i>${siteConfig.tagline} · ${siteConfig.location.town}, ${siteConfig.location.state}</div>
</div>
<div class="r"><img src="data:image/jpeg;base64,${hero.toString('base64')}"></div>
</body></html>`;

const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || chrome, headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const png = await page.screenshot({ type: 'png' });
await browser.close();
await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(root, 'public/og-image.jpg'));
console.log('wrote public/og-image.jpg');
