/**
 * JJ monogram geometry (64×64 grid) — single source of truth for the logo,
 * used by the site (Icons.jsx, Preloader.jsx) and scripts/make-brand.mjs.
 *
 * Two J's with ball terminals; the second steps down and right like the
 * levels of a tray ceiling. The frame and corner lines are the ceiling seen
 * in perspective.
 */
export const MONOGRAM = {
  frame: 'M3 3H61V61H3Z',
  ticks: ['M3 3 9.5 9.5', 'M61 3 54.5 9.5', 'M61 61 54.5 54.5', 'M3 61 9.5 54.5'],
  bars: ['M20.6 13.5H33.1', 'M35.6 20H48.1'],
  stems: [
    'M30.1 15.3V33.5C30.1 39.5 26.7 42.1 22.9 42.1C21.1 42.1 19.5 41.3 18.5 39.9',
    'M45.1 21.8V40C45.1 46 41.7 48.6 37.9 48.6C36.1 48.6 34.5 47.8 33.5 46.4',
  ],
  balls: [
    [18.7, 39.1],
    [33.7, 45.6],
  ],
  stroke: { frame: 1.5, bar: 1.6, stem: 3.6, ball: 2.8 },
};

export const BRAND_COLORS = {
  charcoal: '#10100F',
  ivory: '#F4F0E8',
  bronze: '#C4A477',
};

/** Standalone SVG markup for exports (favicon, brand kit). */
export function monogramSVG({ letters = BRAND_COLORS.ivory, frame = BRAND_COLORS.bronze, tile = null, size = 64, withFrame = true } = {}) {
  const M = MONOGRAM;
  const s = M.stroke;
  const tileEl = tile ? `<rect x="2" y="2" width="60" height="60" rx="8" fill="${tile}"/>` : '';
  const frameEl = withFrame
    ? `<g fill="none" stroke="${frame}" stroke-width="${s.frame}"><path d="${M.frame}"/>${M.ticks.map((d) => `<path d="${d}"/>`).join('')}</g>`
    : '';
  const lettersEl = `<g fill="none" stroke="${letters}" stroke-linecap="round">${M.bars
    .map((d) => `<path d="${d}" stroke-width="${s.bar}"/>`)
    .join('')}${M.stems.map((d) => `<path d="${d}" stroke-width="${s.stem}"/>`).join('')}</g>${M.balls
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="${s.ball}" fill="${letters}"/>`)
    .join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">${tileEl}${frameEl}${lettersEl}</svg>`;
}
