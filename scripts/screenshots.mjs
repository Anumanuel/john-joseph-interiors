/**
 * Visual QA: `npm run preview` in one terminal, then
 *   node scripts/screenshots.mjs [baseUrl] [outDir] [viewportNames...]
 * Captures each section at several viewport sizes, and reports console
 * errors, failed requests and horizontal overflow.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const base = process.argv[2] || 'http://localhost:4173/';
const out = process.argv[3] || '.screenshots';
const only = process.argv.slice(4);
fs.mkdirSync(out, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ||
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find(
    (p) => fs.existsSync(p)
  );

const VIEWPORTS = [
  { name: 'desktop-xl', width: 1920, height: 1080 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'tablet', width: 820, height: 1180, mobile: true },
  { name: 'mobile', width: 390, height: 844, mobile: true },
  { name: 'mobile-sm', width: 360, height: 740, mobile: true },
].filter((v) => !only.length || only.includes(v.name));

const SHOTS = [
  { name: '01-hero', sel: '#top', at: 0 },
  { name: '02-marquee-about', sel: '.marquee', at: -120 },
  { name: '03-about', sel: '#about', at: 0.25 },
  { name: '04-services', sel: '#services', at: 0.2 },
  { name: '05-work', sel: '#work', at: 0.0 },
  { name: '06-work-grid', sel: '.work-grid', at: 0.15 },
  { name: '07-work-grid-2', sel: '.work-grid', at: 0.55 },
  { name: '08-break', sel: '.break', at: 0.62 },
  { name: '09-process', sel: '#process', at: 0.05 },
  { name: '10-process-2', sel: '#process', at: 0.45 },
  { name: '11-contact', sel: '#contact', at: 0.0 },
  { name: '12-contact-form', sel: '.form', at: -80 },
  { name: '13-footer', sel: 'footer', at: 'end' },
];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
const report = [];
for (const vp of VIEWPORTS) {
  const page = await browser.newPage();
  await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
  const errors = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(`[console.${m.type()}] ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
  page.on('requestfailed', (r) => errors.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => r.status() >= 400 && errors.push(`[http ${r.status()}] ${r.url()}`));

  await page.goto(base, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForFunction(() => !document.documentElement.classList.contains('is-loading'), { timeout: 12000 }).catch(() => errors.push('preloader did not finish'));
  await new Promise((r) => setTimeout(r, 2600));
  await page.screenshot({ path: path.join(out, `${vp.name}-01-hero.png`) });

  // Walk the page once so every once-only reveal has fired.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(vp.height * 0.6)) {
    await page.evaluate((y) => (window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y)), y);
    await new Promise((r) => setTimeout(r, 140));
  }

  for (const s of SHOTS.slice(1)) {
    const y = await page.evaluate(({ sel, at }) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      if (at === 'end') return document.documentElement.scrollHeight;
      return Math.max(0, at > -1 && at < 1 ? top + r.height * at : top + at);
    }, s);
    if (y === null) continue;
    await page.evaluate((y) => (window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y)), y);
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(out, `${vp.name}-${s.name}.png`) });
  }

  const overflow = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const offenders = [...document.querySelectorAll('body *')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.right > w + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('.marquee, .panels, .footer__giant');
      })
      .slice(0, 8)
      .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} → ${Math.round(el.getBoundingClientRect().right)}px`);
    return { scrollWidth: document.documentElement.scrollWidth, clientWidth: w, offenders };
  });
  report.push({ viewport: vp.name, errors, overflow });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 2));
