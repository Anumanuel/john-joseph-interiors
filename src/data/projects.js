/**
 * Portfolio entries — John's own photographs.
 *
 *  image     slug in src/data/images.generated.json (run `npm run images`)
 *  category  one of the filter keys in `filters`
 *  inset     editorial layout hint: card sits slightly narrower in its column
 *  hidden    true = kept in the project but not shown on the site
 *
 * Titles and descriptions describe only what each photograph shows.
 * No client names, locations, costs or dates are stated.
 */
export const filters = [
  { key: 'all', label: 'All Work' },
  { key: 'ceilings', label: 'Ceilings' },
  { key: 'interiors', label: 'Interiors' },
  { key: 'art', label: 'Decorative Art' },
  { key: 'landscaping', label: 'Landscaping' },
];

const allProjects = [
  {
    image: 'contemporary-linear-led-cove-ceiling',
    title: 'Linear LED cove ceiling',
    category: 'ceilings',
    discipline: 'Ceiling & Lighting',
    description: 'A recessed tray ceiling with a warm perimeter cove and intersecting linear LED channels, finished around a slim pendant.',
    alt: 'Contemporary false ceiling with warm cove lighting and intersecting linear LED light strips above an empty room',
  },
  {
    image: 'wall-mounted-prayer-unit-walnut-slats',
    title: 'Walnut-slat prayer unit',
    category: 'interiors',
    discipline: 'Prayer Room',
    description: 'A wall-mounted prayer unit with walnut-finish slats, two recessed spotlights, a candle shelf and a cream two-drawer base.',
    alt: 'Wall-mounted prayer unit with vertical walnut slats, a framed Sacred Heart picture, candles on a shelf and cream drawers below',
    inset: true,
  },
  {
    image: '3d-textured-landscape-wall-mural',
    title: 'Relief landscape mural',
    category: 'art',
    discipline: 'Wall Mural',
    description: 'A painted mountain-lake scene framed by sculpted, textured relief trees and rock, raised from the wall for depth.',
    alt: 'Wall mural of a mountain lake and pine forest framed by raised, textured relief trees and rocks',
  },
  {
    image: 'residential-lawn-garden-topiary-hedges',
    title: 'Lawn garden with topiary',
    category: 'landscaping',
    discipline: 'Landscaping',
    description: 'A residential lawn bordered by brick edging, clipped hedges and shaped topiary, with planted beds along the boundary wall.',
    alt: 'Residential garden with a green lawn, brick edging, clipped hedges, topiary trees and potted plants',
  },
  {
    image: 'pop-false-ceiling-panel-moulding-medallion',
    title: 'Panelled POP ceiling',
    category: 'ceilings',
    discipline: 'Ceiling & Lighting',
    description: 'A stepped POP ceiling with layered panel mouldings, a central decorative medallion and recessed downlights.',
    alt: 'White POP false ceiling with layered panel mouldings, a central ceiling medallion and recessed round downlights',
    inset: true,
  },
  {
    image: 'hand-painted-bluebirds-wall-art',
    title: 'Hand-painted bluebirds',
    category: 'art',
    discipline: 'Wall Art',
    description: 'Two bluebirds perched on a painted timber post, hand-painted directly onto a wall.',
    alt: 'Hand-painted wall art of two blue and yellow birds perched on a painted wooden post',
  },
  {
    image: 'wooden-slat-marble-prayer-corner',
    title: 'Slatted prayer corner',
    category: 'interiors',
    discipline: 'Prayer Room',
    description: 'Timber slat panels either side of a marble-effect backdrop, lit by a concealed warm strip, with a floating shelf.',
    alt: 'Prayer corner with wooden slat panels, a white and gold marble-effect backdrop, a crucifix and a statue of Mary on a floating shelf',
  },
  {
    image: 'natural-rock-waterfall-water-feature',
    title: 'Rock waterfall feature',
    category: 'landscaping',
    discipline: 'Water Feature',
    description: 'A layered rock waterfall spilling into a shallow pool, softened with ferns and planting.',
    alt: 'Garden water feature with water falling over stacked natural rocks into a shallow pool, framed by ferns',
    inset: true,
  },
  {
    image: 'open-hands-painting-on-canvas',
    title: 'Open hands',
    category: 'art',
    discipline: 'Painting',
    description: 'A painted study of open, cupped hands on a dark ground, shown on the easel.',
    alt: 'Painting of two open, cupped hands against a black background, standing on a wooden easel',
  },
  {
    image: 'tray-ceiling-crown-moulding-cove-light',
    title: 'Tray ceiling with crown moulding',
    category: 'ceilings',
    discipline: 'Ceiling & Lighting',
    description: 'A tray ceiling with stepped crown moulding, concealed cove lighting and recessed downlights.',
    alt: 'Tray ceiling with stepped crown moulding, glowing cove lighting and recessed downlights',
  },
  {
    image: 'wooden-cross-amber-glass-inlay',
    title: 'Cross with amber glass inlay',
    category: 'interiors',
    discipline: 'Religious Decor',
    description: 'A timber-framed cross inlaid with amber and gold glass pieces that glow when lit.',
    alt: 'Wooden cross inlaid with glowing amber and gold glass pieces, mounted on a textured wall',
    inset: true,
  },
  {
    image: 'courtyard-garden-hanging-planters-pebbles',
    title: 'Courtyard garden',
    category: 'landscaping',
    discipline: 'Landscaping',
    description: 'A compact courtyard with lawn, stepping stones, white pebble borders, a planter shelf and hanging pots.',
    alt: 'Small courtyard garden with lawn, stepping stones, white pebble borders, terracotta planters and hanging pots',
  },
  {
    image: 'red-rose-acrylic-painting',
    title: 'Red rose study',
    category: 'art',
    discipline: 'Painting',
    description: 'A close study of a red rose in paint, worked in a sketchbook.',
    alt: 'Painting of a red rose bud seen from below with green sepals, in a spiral sketchbook',
  },
  {
    image: 'garden-granite-table-bench-seating',
    title: 'Granite garden seating',
    category: 'landscaping',
    discipline: 'Outdoor Seating',
    description: 'A granite table and bench set placed on a lawn beneath flowering trees.',
    alt: 'Granite stone table with four curved benches on a lawn under trees with yellow flowers',
    inset: true,
  },
  {
    image: 'pencil-portrait-sketch',
    title: 'Pencil portrait',
    category: 'art',
    discipline: 'Portrait Sketch',
    description: 'A detailed graphite portrait, built up with fine hatching.',
    alt: 'Graphite pencil portrait sketch of an elderly man wearing glasses',
  },
  {
    image: '3d-street-art-wall-mural',
    title: 'Figure through the wall',
    category: 'art',
    discipline: '3D Wall Art',
    description: 'A painted figure that appears to tear through a concrete wall, a trompe-l’œil effect.',
    alt: 'Painted mural of a masked figure appearing to break out through a grey concrete wall',
  },
  {
    image: 'backlit-led-light-box-display',
    title: 'Backlit LED light box',
    category: 'interiors',
    discipline: 'Lighting',
    description: 'An LED-backlit display frame, evenly lit from edge to edge.',
    alt: 'Illuminated LED light box frame displaying a winter village poster',
    inset: true,
  },
  {
    // Not shown: the photo carries another artist's watermark. Only enable
    // if this piece is confirmed to be John's own work (and use an
    // unwatermarked photo).
    image: '3d-relief-leaf-vine-wall-sculpture',
    title: '3D relief leaf wall',
    category: 'art',
    discipline: '3D Wall Art',
    description: 'A sculpted relief of leaves and vines across a feature wall.',
    alt: 'Sculpted white 3D leaf and vine relief across a grey feature wall',
    hidden: true,
  },
];

export const projects = allProjects
  .filter((p) => !p.hidden)
  .map((p, i) => ({ ...p, id: p.image, number: String(i + 1).padStart(2, '0') }));
