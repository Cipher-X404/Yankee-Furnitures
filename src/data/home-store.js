/**
 * Yankee Furniture — Index Page Commerce & Editorial Data
 * Single source of truth for the rebuilt homepage below the hero.
 * Indicative seed prices (NGN) and lead times — replace with live catalogue records.
 */

export const HOME_CRAFT_LEDGER = [
  {
    index: '01',
    title: 'Furniture & Seating',
    meta: 'Sofas, dining tables, accent chairs, consoles',
    href: '/collections/living-room/',
  },
  {
    index: '02',
    title: 'Architectural Lighting',
    meta: 'Pendants, chandeliers, floor & bedside lamps',
    href: '/collections/lighting/',
  },
  {
    index: '03',
    title: 'Objects & Decor',
    meta: 'Carved marble, brushed brass, stoneware & linen',
    href: '/collections/decor/',
  },
  {
    index: '04',
    title: 'Interior Commissions',
    meta: 'Floor plans, custom millwork & full room styling',
    href: '/collections/interior-design/',
  },
];

export const HOME_OPENING_MEDIA = {
  primary: {
    url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
    alt: 'Warm contemporary living room anchored by a tailored low-profile sofa and sculptural side tables',
    caption: 'Plate 01 — The Living Alcove, Owerri Showroom',
  },
  secondary: {
    url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=1000&q=80',
    alt: 'Sculpted lounge armchair crafted with curved upholstery and solid timber base',
    caption: 'Plate 02 — Hand-finished joinery & silhouette study',
  },
};

export const HOME_EDITION_FILTERS = [
  { id: 'all', label: 'All Editions' },
  { id: 'living-room', label: 'Living Room' },
  { id: 'dining', label: 'Dining' },
  { id: 'accent-chairs', label: 'Accent Chairs' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'decor', label: 'Objects' },
];

export const HOME_EDITIONS = [
  {
    id: 'owerri-sofa',
    name: 'The Owerri Sofa',
    category: 'living-room',
    categoryLabel: 'Living Room',
    price: 3850000,
    priceNote: 'From',
    availability: 'In Showroom',
    leadTime: 'Ready to deliver',
    material: 'Performance Velvet · Brushed Brass · Kiln-Dried Iroko',
    dimensions: 'W 280 × D 104 × H 74 cm',
    story: 'Deep feather-wrapped seating cut and stitched by hand in Owerri for slow evenings.',
    featured: true,
    route: '/collections/living-room/',
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1600&q=80',
    alt: 'Deep upholstered luxury sofa framed in a softly lit room',
  },
  {
    id: 'gathering-table',
    name: 'The Gathering Table',
    category: 'dining',
    categoryLabel: 'Dining',
    price: 2950000,
    priceNote: 'From',
    availability: 'Made to Order',
    leadTime: '4–6 weeks',
    material: 'Solid Oiled Oak · Concealed Steel Spine',
    dimensions: 'L 240–360 × W 105 × H 76 cm',
    story: 'Extends smoothly from six seats to twelve without disturbing the balance of the room.',
    featured: false,
    route: '/collections/dining/',
    image:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=80',
    alt: 'Long solid timber dining table arranged with sculptural chairs',
  },
  {
    id: 'the-reader',
    name: 'The Reader Lounge Chair',
    category: 'accent-chairs',
    categoryLabel: 'Accent Chairs',
    price: 980000,
    priceNote: 'Each',
    availability: 'In Showroom',
    leadTime: 'Ready to deliver',
    material: 'Tailored Bouclé · Solid Walnut Legs',
    dimensions: 'W 72 × D 76 × H 79 cm',
    story: 'Low-slung pitch tuned for lamplight, quiet corners, and hours without shifting.',
    featured: false,
    route: '/collections/accent-chairs/',
    image:
      'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1200&q=80',
    alt: 'Sculptural single lounge chair in warm studio light',
  },
  {
    id: 'solstice-pendant',
    name: 'The Solstice Pendant',
    category: 'lighting',
    categoryLabel: 'Lighting',
    price: 640000,
    priceNote: 'Each',
    availability: 'In Showroom',
    leadTime: 'Ready to deliver',
    material: 'Powder-Coated Aluminum · Warm Opal Diffuser · 2700K',
    dimensions: 'Ø 52 × H 38 cm · Drop adjustable',
    story: 'Casts warm downward pools over dining tables and quiet foyers, wired for smooth dimming.',
    featured: false,
    route: '/collections/lighting/',
    image:
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80',
    alt: 'Minimalist warm brass pendant lamp casting soft evening light',
  },
  {
    id: 'orbit-coffee-table',
    name: 'The Orbit Coffee Table',
    category: 'living-room',
    categoryLabel: 'Living Room',
    price: 1250000,
    priceNote: 'From',
    availability: 'Made to Order',
    leadTime: '3–4 weeks',
    material: 'Honed Travertine · Dark Oak Plinth',
    dimensions: 'Ø 115 × H 34 cm',
    story: 'Low stone mass that anchors soft seating without visually crowding the floor.',
    featured: false,
    route: '/collections/living-room/',
    image:
      'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1200&q=80',
    alt: 'Architectural low coffee table in a minimalist living room',
  },
  {
    id: 'still-vase-set',
    name: 'The Still Vessel Trio',
    category: 'decor',
    categoryLabel: 'Objects',
    price: 215000,
    priceNote: 'Set of 3',
    availability: 'In Showroom',
    leadTime: 'Same-day pickup',
    material: 'Matte Stoneware · Raw Mineral Glaze',
    dimensions: 'H 18 / 26 / 34 cm',
    story: 'Wheel-thrown vessels finished quiet enough to sit beside stone, brass, or bare oak.',
    featured: false,
    route: '/collections/decor/',
    image:
      'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=80',
    alt: 'Minimal stoneware vase and sculptural decor objects on a warm surface',
  },
  {
    id: 'pool-floor-lamp',
    name: 'The Pool Floor Lamp',
    category: 'lighting',
    categoryLabel: 'Lighting',
    price: 720000,
    priceNote: 'Each',
    availability: 'In Showroom',
    leadTime: 'Ready to deliver',
    material: 'Satin Brass · Heavy Marble Base · Linen Shade',
    dimensions: 'H 168 × Ø 40 cm',
    story: 'Turns a dark corner into a room of its own the moment dusk settles.',
    featured: false,
    route: '/collections/lighting/',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
    alt: 'Architectural floor lamp casting a warm directional cone of light',
  },
];

export const HOME_DEPARTMENTS = [
  {
    id: 'living-room',
    index: '01',
    name: 'Living Room',
    subtitle: 'Modular sofas, coffee tables, consoles & woven rugs',
    count: '12 Pieces',
    url: '/collections/living-room/',
    image:
      'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80',
    alt: 'Structured luxury sofa in a calm living room setting',
  },
  {
    id: 'dining',
    index: '02',
    name: 'Dining',
    subtitle: 'Extension tables, upholstered seating & credenzas',
    count: '09 Pieces',
    url: '/collections/dining/',
    image:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=80',
    alt: 'Warm dining room featuring a long solid oak table',
  },
  {
    id: 'accent-chairs',
    index: '03',
    name: 'Accent Chairs',
    subtitle: 'Standalone silhouettes shaped for quiet corners',
    count: '08 Pieces',
    url: '/collections/accent-chairs/',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    alt: 'Standalone upholstered accent chair in crisp side light',
  },
  {
    id: 'lighting',
    index: '04',
    name: 'Lighting',
    subtitle: 'Pendants, chandeliers, wall sconces & floor lamps',
    count: '10 Pieces',
    url: '/collections/lighting/',
    image:
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80',
    alt: 'Suspended warm brass pendant lighting fixture',
  },
  {
    id: 'decor',
    index: '05',
    name: 'Decor & Objects',
    subtitle: 'Vessels, carved marble bowls, mirrors & textiles',
    count: '14 Objects',
    url: '/collections/decor/',
    image:
      'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1200&q=80',
    alt: 'Styled interior shelf with sculptural objects and warm light',
  },
  {
    id: 'interior-design',
    index: '06',
    name: 'Interior Design',
    subtitle: 'End-to-end room architecture, sourcing & installation',
    count: 'Full Service',
    url: '/collections/interior-design/',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    alt: 'Complete bespoke luxury living interior curated by Yankee Furniture',
  },
];

export const HOME_RESIDENCY = {
  eyebrow: '04 / Featured Commission · Owerri',
  title: 'The Okafor Living Room',
  quote: '“We asked for a living room. We got the one room where everyone stays until midnight.”',
  brief:
    'Built around floor-to-ceiling daylight for a family of five—combining deep tailored seating, low honed stone, and warm evening illumination so nobody ever perches.',
  location: 'New Owerri · Completed 2024',
  primaryImage: {
    url: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1400&q=80',
    alt: 'Complete Okafor residence living space styled with tailored seating and natural light',
  },
  detailImages: [
    {
      url: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=900&q=80',
      alt: 'Sculpted lounge corner detail inside the Okafor residence',
      caption: 'Corner Study',
    },
    {
      url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
      alt: 'Evening lighting atmosphere across the seating zone',
      caption: '2700K Lighting Plan',
    },
  ],
  pieceIds: ['owerri-sofa', 'orbit-coffee-table', 'pool-floor-lamp'],
};

export const HOME_MATERIALS = [
  {
    index: 'M.01',
    name: 'Natural Timber & Woven Cane',
    origin: 'Timber Workshop · Owerri',
    note: 'Kiln-dried hardwoods paired with breathable hand-woven cane and warm linen drapery.',
    image:
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1100&q=80',
    alt: 'Warm natural timber bed frame, woven pendant light, and layered linen textiles',
  },
  {
    index: 'M.02',
    name: 'Matte Steel & Brass Fittings',
    origin: 'Architectural Hardware',
    note: 'Weighted bases, clean powder-coated shades, and solid metal joints built for decades of daily switching.',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=80',
    alt: 'Architectural matte steel floor lamp photographed against a pale wall',
  },
  {
    index: 'M.03',
    name: 'Oiled Oak & Tailored Seating',
    origin: 'Dining & Upholstery Atelier',
    note: 'Solid wood tables oiled to soften with use, paired with dense upholstery chosen for family life.',
    image:
      'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?auto=format&fit=crop&w=1100&q=80',
    alt: 'Solid oak round dining table surrounded by tailored upholstered chairs',
  },
];

export const HOME_ASSURANCES = [
  {
    index: '01',
    title: 'White-Glove Delivery',
    detail:
      'Scheduled delivery, room placement, full assembly, and packaging removal across Owerri and nationwide.',
  },
  {
    index: '02',
    title: 'Custom Dimensions',
    detail:
      'Adjust sofa spans, dining lengths, stone tops, and upholstery shades to suit your exact floor plan.',
  },
  {
    index: '03',
    title: 'Private Showroom Visit',
    detail:
      'Inspect grain, sit every frame, and test lighting warmth at 24 Egbu Road before committing to an order.',
  },
  {
    index: '04',
    title: 'Trade & Architects',
    detail:
      'Dedicated specification sheets, finish samples, and realistic build schedules for residential studios.',
  },
];

export const HOME_SHOWROOM_STAGE = {
  eyebrow: '24 Egbu Road · Owerri · Mon–Sat, 9AM–6PM',
  title: 'Sit in it before you decide.',
  copy: 'Photographs show proportion. Only the showroom reveals how deep a seat feels and how brass warms at dusk.',
  image:
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=80',
  alt: 'Wide architectural view of the Yankee Furniture showroom interior in warm evening light',
};
