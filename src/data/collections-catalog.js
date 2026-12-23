/**
 * Yankee Furniture — Unified Collections Catalog Data
 * Combines piece specifications, indicative NGN pricing, dimensions, materials,
 * and room links from PIECES, HOME_EDITIONS, and GALLERY_FRAMES.
 */

import { PIECES } from './pieces.js';
import { HOME_EDITIONS } from './home-store.js';
import { GALLERY_FRAMES } from './gallery.js';
import { COLLECTION_ROOMS, MATERIAL_FILTERS } from './rooms.js';
import { formatNaira } from '@utils/format.js';

const ROOM_META = new Map(COLLECTION_ROOMS.map((r) => [r.slug, r]));
const EDITION_BY_ID = new Map(HOME_EDITIONS.map((e) => [e.id, e]));
const GALLERY_BY_NAME = new Map(
  GALLERY_FRAMES.filter((f) => f.piece).map((f) => [f.piece.toLowerCase(), f])
);

/** Curated photography overrides so catalog plates never look repetitive. */
const PHOTO_OVERRIDES = {
  'owerri-sofa': {
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1400&q=85',
    alt: 'The Owerri Sofa upholstered in deep velvet on sculpted timber legs',
  },
  'orbit-coffee-table': {
    image:
      'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1400&q=85',
    alt: 'The Orbit Coffee Table in honed stone anchoring a calm living space',
  },
  'ember-side-chair': {
    image:
      'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Ember Side Chair with curved upholstered back and solid oak frame',
  },
  'dune-rug': {
    image:
      'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Dune Rug grounding a sunlit living room with neutral woven texture',
  },
  'long-console': {
    image:
      'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Long Console in solid oak styled along a quiet architectural wall',
  },
  'gathering-table': {
    image:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1400&q=85',
    alt: 'The Gathering Table in solid oiled oak surrounded by tailored chairs',
  },
  'the-reader': {
    image:
      'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Reader sculptural lounge chair photographed in warm side light',
  },
  'the-host': {
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Host upholstered chair oriented for conversation',
  },
  'the-window': {
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Window chair resting in warm afternoon daylight',
  },
  'the-quiet-one': {
    image:
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Quiet One rattan and linen seating piece in warm natural light',
  },
  'solstice-pendant': {
    image:
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Solstice Pendant suspended in warm evening glow',
  },
  'pool-floor-lamp': {
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Pool Floor Lamp casting a directional pool of warm light',
  },
  'still-vase': {
    image:
      'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Still Vase stoneware vessel in matte mineral glaze',
  },
  'orbit-tray': {
    image:
      'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1200&q=85',
    alt: 'The Orbit Tray styled on an architectural shelf with warm objects',
  },
};

const DIMENSIONS_MAP = {
  'owerri-sofa': 'W 280 × D 104 × H 74 cm',
  'orbit-coffee-table': 'Ø 115 × H 34 cm',
  'ember-side-chair': 'W 68 × D 70 × H 78 cm',
  'dune-rug': '240 × 340 cm',
  'long-console': 'W 220 × D 44 × H 76 cm',
  'gathering-table': 'L 240–360 × W 105 × H 76 cm',
  'the-reader': 'W 72 × D 76 × H 79 cm',
  'the-host': 'W 74 × D 70 × H 82 cm',
  'the-window': 'W 66 × D 74 × H 77 cm',
  'the-quiet-one': 'W 70 × D 68 × H 76 cm',
  'solstice-pendant': 'Ø 52 × H 38 cm · 2700K',
  'constellation-chandelier': 'Ø 110 × H 42 cm · 12 Arms',
  'pool-floor-lamp': 'H 168 × Ø 40 cm · 2700K',
  'small-sun-table-lamp': 'Ø 26 × H 32 cm · Opal Glass',
  'rim-wall-sconce': 'W 18 × D 12 × H 28 cm · 2700K',
  'orbit-tray': 'Ø 42 × H 4 cm',
  'still-vase': 'H 28 × Ø 16 cm',
  'arc-mirror': 'W 90 × H 140 cm',
  'ember-candle-holder': 'Ø 11 × H 19 cm',
  'tide-bowl': 'Ø 34 × H 12 cm',
  'column-sculpture': 'W 14 × D 14 × H 36 cm',
  'linen-runner': '45 × 260 cm',
  'halo-votive': 'Ø 10 × H 12 cm',
  'horizon-frame': '50 × 70 cm',
};

const EXTRA_CATALOG_PIECES = [
  {
    id: 'egbu-leather-sofa',
    room: 'living-room',
    name: 'The Egbu Leather Sofa',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'SADDLE LEATHER, IROKO', year: '2024' },
    story: 'Full-grain saddle leather stretched over a deep, low-slung hardwood plinth.',
    image:
      'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Structured full-grain saddle leather sofa in a calm room',
    price: 4250000,
    priceNote: 'From',
    availability: 'In Showroom',
    leadTime: 'Ready to deliver',
    dimensions: 'W 245 × D 96 × H 78 cm',
    materialTags: ['oak', 'linen'],
  },
  {
    id: 'orbit-bistro-table',
    room: 'dining',
    name: 'The Orbit Bistro Table',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'MATTE LACQUER, SOLID BEECH', year: '2024' },
    story: 'Round breakfast and apartment dining table proportioned for four unhurried seats.',
    image:
      'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Round dining table paired with upholstered chairs',
    price: 980000,
    priceNote: 'From',
    availability: 'Made to Order',
    leadTime: '3–4 weeks',
    dimensions: 'Ø 100 × H 75 cm',
    materialTags: ['oak', 'linen'],
  },
];

function extractMaterialTags(materialStr = '') {
  const lower = materialStr.toLowerCase();
  const tags = [];
  if (lower.includes('velvet')) tags.push('velvet');
  if (lower.includes('brass')) tags.push('brass');
  if (lower.includes('marble')) tags.push('marble');
  if (lower.includes('oak') || lower.includes('iroko') || lower.includes('walnut') || lower.includes('hardwood')) {
    tags.push('oak');
  }
  if (lower.includes('rattan') || lower.includes('cane')) tags.push('rattan');
  if (lower.includes('linen') || lower.includes('wool') || lower.includes('bouclé')) tags.push('linen');
  if (lower.includes('stone') || lower.includes('travertine') || lower.includes('glass')) tags.push('stone');
  return tags.length ? tags : ['oak'];
}

export const CATALOG_ROOM_FILTERS = [
  { id: 'all', label: 'All Rooms' },
  { id: 'living-room', label: 'Living Room' },
  { id: 'dining', label: 'Dining' },
  { id: 'accent-chairs', label: 'Accent Chairs' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'decor', label: 'Decor' },
];

export const CATALOG_MATERIAL_FILTERS = [
  { id: 'all', label: 'All Materials' },
  ...MATERIAL_FILTERS,
];

const basePieces = PIECES.filter((p) => !p.isSetting).map((piece) => {
  const edition = EDITION_BY_ID.get(piece.id);
  const galleryMatch = GALLERY_BY_NAME.get(piece.name.toLowerCase());
  const roomMeta = ROOM_META.get(piece.room);
  const override = PHOTO_OVERRIDES[piece.id];
  const materialLabel = edition?.material || piece.provenance?.material || piece.material || 'Handcrafted';
  const price = edition?.price || galleryMatch?.price || null;
  const priceNote = edition?.priceNote || galleryMatch?.priceNote || '';
  const availability = edition?.availability || galleryMatch?.availability || 'Made to Order';
  const leadTime = edition?.leadTime || (availability === 'In Showroom' ? 'Ready to deliver' : '4–6 weeks');

  return {
    id: piece.id,
    name: piece.name,
    room: piece.room,
    roomLabel: roomMeta?.name || piece.room,
    roomUrl: roomMeta?.url || '/collections/',
    materialLabel,
    materialTags: extractMaterialTags(materialLabel),
    dimensions: edition?.dimensions || piece.specs || DIMENSIONS_MAP[piece.id] || 'Custom sizing',
    year: piece.provenance?.year || '2024',
    story: piece.story,
    price,
    priceDisplay: price ? `${priceNote ? `${priceNote} ` : ''}${formatNaira(price)}` : 'By specification',
    availability,
    leadTime,
    image: override?.image || piece.image,
    imageAlt: override?.alt || piece.imageAlt,
  };
});

const extraPieces = EXTRA_CATALOG_PIECES.map((piece) => {
  const roomMeta = ROOM_META.get(piece.room);
  return {
    id: piece.id,
    name: piece.name,
    room: piece.room,
    roomLabel: roomMeta?.name || piece.room,
    roomUrl: roomMeta?.url || '/collections/',
    materialLabel: piece.provenance.material,
    materialTags: piece.materialTags,
    dimensions: piece.dimensions,
    year: piece.provenance.year,
    story: piece.story,
    price: piece.price,
    priceDisplay: `${piece.priceNote} ${formatNaira(piece.price)}`,
    availability: piece.availability,
    leadTime: piece.leadTime,
    image: piece.image,
    imageAlt: piece.imageAlt,
  };
});

/** Complete 26-piece interactive collection catalogue. */
export const COLLECTIONS_CATALOG = [...basePieces, ...extraPieces];

/** Observation Study points for Section 2 (The Owerri Sofa study). */
export const OBSERVATION_STUDIES = [
  {
    id: 'seat-depth',
    tab: 'Seat depth · 62 cm',
    fact: '62 cm of feather-wrapped depth lets you sit upright for conversation or stretch out for the evening without sinking.',
    detail: 'Upholstery · Performance velvet · Hand-stitched welt seams',
    scale: 1.06,
    origin: '50% 58%',
  },
  {
    id: 'iroko-frame',
    tab: 'Frame · Kiln-dried Iroko',
    fact: 'Kiln-dried Nigerian hardwood joined with pegged tenons so the frame stays quiet under decades of family use.',
    detail: 'Structure · Kiln-dried Iroko · Reupholsterable webbing',
    scale: 1.18,
    origin: '24% 68%',
  },
  {
    id: 'brass-plinth',
    tab: 'Legs · Brushed brass',
    fact: 'Turned brass collars lift the mass 14 cm off the floor so daylight and evening lamplight pass cleanly underneath.',
    detail: 'Hardware · Hand-brushed solid brass · Felt floor glides',
    scale: 1.24,
    origin: '76% 84%',
  },
];
