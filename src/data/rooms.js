/**
 * Yankee Furniture — Rooms Data (the house's floor plan)
 * Single source of truth for room names, concepts, coordinates, materials,
 * and imagery — consumed by Collections (plan grid + diagram), About (house
 * recap), Showroom (on display), and shared next-room rows.
 */

export const COLLECTION_ROOMS = [
  {
    id: 'collections-living-room',
    index: '02.01',
    slug: 'living-room',
    zone: 'LIVING',
    name: 'Living Room',
    roomName: 'The Living Alcove',
    concept: 'The warmest room, and the slowest page. The sofa is the protagonist.',
    tileLine: 'Sofas and seating for slow evenings.',
    pieceCount: 12,
    url: '/collections/living-room/',
    materials: ['velvet', 'brass', 'oak'],
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Warm living room vignette with velvet sofa and brass side table',
  },
  {
    id: 'collections-dining',
    index: '02.02',
    slug: 'dining',
    zone: 'DINING',
    name: 'Dining',
    roomName: 'The Gathering Table',
    concept: 'The ceremony room. The table extends as you scroll.',
    tileLine: 'Tables and chairs for the meals that become memories.',
    pieceCount: 9,
    url: '/collections/dining/',
    materials: ['oak', 'stone', 'linen'],
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Dining room with a long timber table set for a gathering',
  },
  {
    id: 'collections-accent-chairs',
    index: '02.03',
    slug: 'accent-chairs',
    zone: 'CHAIRS',
    name: 'Accent Chairs',
    roomName: 'The Soloists',
    concept: 'One chair per screen. Every chair has a character.',
    tileLine: 'One seat, one statement.',
    pieceCount: 8,
    url: '/collections/accent-chairs/',
    materials: ['velvet', 'rattan', 'linen'],
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Sculptural accent chair in a quiet corner',
  },
  {
    id: 'collections-lighting',
    index: '02.04',
    slug: 'lighting',
    zone: 'LIGHT',
    name: 'Lighting',
    roomName: 'The Light Rooms',
    concept: 'The darkest page. Your cursor is the lamp.',
    tileLine: 'Light that shapes the room twice — by day, and by lamplight.',
    pieceCount: 10,
    url: '/collections/lighting/',
    materials: ['brass', 'rattan'],
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Brass pendant light glowing in a dark room',
  },
  {
    id: 'collections-decor',
    index: '02.05',
    slug: 'decor',
    zone: 'DECOR',
    name: 'Decor',
    roomName: 'The Vignette Shelf',
    concept: 'A cabinet of curiosities. Small things, whole rooms.',
    tileLine: 'The objects that finish a room.',
    pieceCount: 14,
    url: '/collections/decor/',
    materials: ['marble', 'stone', 'brass'],
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Decor objects arranged on a styled shelf',
  },
  {
    id: 'collections-interior-design',
    index: '02.06',
    slug: 'interior-design',
    zone: 'DESIGN',
    name: 'Interior Design',
    roomName: 'The Invitation',
    concept: 'The PLACE door. Whole rooms, drawn around your life.',
    tileLine: 'Whole rooms, drawn around your life.',
    pieceCount: null,
    url: '/collections/interior-design/',
    materials: ['velvet', 'brass', 'marble', 'oak', 'rattan', 'linen', 'stone'],
    isPlace: true,
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80',
    imageAlt: 'Complete interior scheme with layered lighting and textiles',
  },
];

export const GALLERY_ROUTES = [
  { id: 'gallery-showroom', name: 'Showroom', roomName: 'Open House', url: '/gallery/showroom/' },
  {
    id: 'gallery-completed-projects',
    name: 'Completed Projects',
    roomName: 'The Residents',
    url: '/gallery/completed-projects/',
  },
];

/** Material wayfinding chips (02-collections.md S3). */
export const MATERIAL_FILTERS = [
  { id: 'velvet', label: 'Velvet' },
  { id: 'brass', label: 'Brushed Brass' },
  { id: 'marble', label: 'Marble' },
  { id: 'oak', label: 'Oak' },
  { id: 'rattan', label: 'Rattan' },
  { id: 'linen', label: 'Linen' },
  { id: 'stone', label: 'Stone' },
];
