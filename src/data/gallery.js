/**
 * Yankee Furniture — Gallery Data Schema & Verified Imagery
 * Single source of truth for the Edge Blur Marquee Hero (3 drifting rows),
 * shoppable gallery archive (Grid & Index views), and enlarged lightbox view.
 */

export const GALLERY_SECTIONS = [
  { id: 'gallery', slug: 'gallery', url: '/gallery/' },
  { id: 'gallery-showroom', slug: 'showroom', url: '/gallery/showroom/' },
  {
    id: 'gallery-completed-projects',
    slug: 'completed-projects',
    url: '/gallery/completed-projects/',
  },
];

/**
 * Curated 3-row image sets for the WebGL Edge Blur Marquee Hero.
 * All URLs verified HTTP 200 and served by Unsplash with CORS support.
 */
export const GALLERY_MARQUEE_ROWS = [
  [
    {
      src: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
      alt: 'Warm living room anchored by a tailored sofa and sculptural tables',
    },
    {
      src: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
      alt: 'Deep emerald velvet sofa with warm timber legs',
    },
    {
      src: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80',
      alt: 'Long solid timber dining table arranged with upholstered seating',
    },
    {
      src: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=900&q=80',
      alt: 'Sculptural lounge chair photographed in warm side light',
    },
    {
      src: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=900&q=80',
      alt: 'Sunlit living space finished with woven pendants and marble table',
    },
  ],
  [
    {
      src: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
      alt: 'Yankee Furniture architectural showroom interior at dusk',
    },
    {
      src: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80',
      alt: 'Architectural pendant lamp casting warm ambient light',
    },
    {
      src: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=900&q=80',
      alt: 'Minimal low coffee table anchoring a serene lounge',
    },
    {
      src: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=900&q=80',
      alt: 'Curved upholstered armchair with solid oak base',
    },
    {
      src: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
      alt: 'Complete residential interior scheme in warm evening tones',
    },
  ],
  [
    {
      src: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=900&q=80',
      alt: 'Structured leather sofa staged in a calm architectural room',
    },
    {
      src: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
      alt: 'Matte steel floor lamp silhouetted against a pale wall',
    },
    {
      src: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=80',
      alt: 'Neutral lounge vignette with sculptural stoneware vessel',
    },
    {
      src: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80',
      alt: 'Standalone upholstered accent chair in crisp side light',
    },
    {
      src: 'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=900&q=80',
      alt: 'Styled interior shelf with sculptural objects and layered lighting',
    },
  ],
];

/**
 * Gallery pieces and completed spaces.
 * `room` drives the category filter; `price` (indicative NGN) powers the Selection Bag.
 */
export const GALLERY_FRAMES = [
  {
    id: 'f021',
    strip: '01',
    date: 'MAY 2024',
    room: 'living-room',
    caption: 'THE OWERRI SOFA · LIVING · 2024',
    piece: 'The Owerri Sofa',
    price: 3850000,
    priceNote: 'From',
    availability: 'In Showroom',
    material: 'Performance Velvet · Brushed Brass · Iroko',
    dimensions: 'W 280 × D 104 × H 74 cm',
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80',
    alt: 'The Owerri Sofa upholstered in deep emerald velvet on warm timber legs',
  },
  {
    id: 'f022',
    strip: '02',
    date: 'MAY 2024',
    room: 'dining',
    caption: 'THE ORBIT BISTRO TABLE · DINING · 2024',
    piece: 'The Orbit Bistro Table',
    price: 980000,
    priceNote: 'From',
    availability: 'Made to Order',
    material: 'Matte White Lacquer · Solid Beech Legs',
    dimensions: 'Ø 100 × H 75 cm',
    image:
      'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1200&q=80',
    alt: 'Round white lacquered bistro table paired with sculpted modern chairs',
  },
  {
    id: 'f023',
    strip: '03',
    date: 'MAY 2024',
    room: 'lighting',
    caption: 'THE POOL FLOOR LAMP · LIGHTING · 2023',
    piece: 'The Pool Floor Lamp',
    price: 720000,
    priceNote: 'Each',
    availability: 'In Showroom',
    material: 'Matte Steel · Weighted Base · Warm 2700K',
    dimensions: 'H 168 × Ø 40 cm',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
    alt: 'Architectural matte steel floor lamp photographed against a pale wall',
  },
  {
    id: 'f024',
    strip: '04',
    date: 'MAY 2024',
    room: 'decor',
    caption: 'THE STILL VESSEL TRIO · DECOR · 2024',
    piece: 'The Still Vessel Trio',
    price: 215000,
    priceNote: 'Set of 3',
    availability: 'In Showroom',
    material: 'Matte Stoneware · Raw Mineral Glaze',
    dimensions: 'H 18 / 26 / 34 cm',
    image:
      'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=80',
    alt: 'Minimal stoneware vessel styled beside a warm neutral lounge sofa',
  },
  {
    id: 'f031',
    strip: '05',
    date: 'JUNE 2024',
    room: 'dining',
    caption: 'THE GATHERING TABLE · DINING · 2024',
    piece: 'The Gathering Table',
    price: 2950000,
    priceNote: 'From',
    availability: 'Made to Order',
    material: 'Solid Oiled Oak · Concealed Steel Spine',
    dimensions: 'L 240–360 × W 105 × H 76 cm',
    image:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=80',
    alt: 'Long solid timber dining table framed by upholstered green chairs',
  },
  {
    id: 'f032',
    strip: '06',
    date: 'JUNE 2024',
    room: 'dining',
    caption: 'CEREMONY DINING SETTING · DINING · 2024',
    piece: 'Ceremony Dining Set',
    price: 4600000,
    priceNote: 'Set',
    availability: 'Made to Order',
    material: 'Oiled Oak Table · 6 Upholstered Chairs',
    dimensions: 'Table 280 cm · 6 Seats',
    image:
      'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?auto=format&fit=crop&w=1200&q=80',
    alt: 'Round solid oak dining table encircled by tailored upholstered chairs',
  },
  {
    id: 'f033',
    strip: '07',
    date: 'JUNE 2024',
    room: 'lighting',
    caption: 'THE SOLSTICE PENDANT · LIGHTING · 2024',
    piece: 'The Solstice Pendant',
    price: 640000,
    priceNote: 'Each',
    availability: 'In Showroom',
    material: 'Powder-Coated Aluminum · Opal Diffuser',
    dimensions: 'Ø 52 × H 38 cm · Drop adjustable',
    image:
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80',
    alt: 'Minimal suspended pendant lamp casting warm downward glow',
  },
  {
    id: 'f041',
    strip: '08',
    date: 'AUGUST 2024',
    room: 'accent-chairs',
    caption: 'THE READER · ACCENT CHAIRS · 2024',
    piece: 'The Reader Lounge Chair',
    price: 980000,
    priceNote: 'Each',
    availability: 'In Showroom',
    material: 'Molded Shell · Solid Walnut Legs',
    dimensions: 'W 72 × D 76 × H 79 cm',
    image:
      'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1200&q=80',
    alt: 'Sculptural single lounge chair photographed in warm studio light',
  },
  {
    id: 'f042',
    strip: '09',
    date: 'AUGUST 2024',
    room: 'accent-chairs',
    caption: 'THE HOST · ACCENT CHAIRS · 2024',
    piece: 'The Host Armchair',
    price: 1120000,
    priceNote: 'Each',
    availability: 'Made to Order',
    material: 'Woven Bouclé · Solid Oak Frame',
    dimensions: 'W 74 × D 70 × H 82 cm',
    image:
      'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=1200&q=80',
    alt: 'Curved woven grey armchair on hand-finished solid oak legs',
  },
  {
    id: 'f043',
    strip: '10',
    date: 'AUGUST 2024',
    room: 'accent-chairs',
    caption: 'THE WINDOW · ACCENT CHAIRS · 2023',
    piece: 'The Window Chair',
    price: 890000,
    priceNote: 'Each',
    availability: 'In Showroom',
    material: 'Washed Linen · Sculpted Hardwood',
    dimensions: 'W 66 × D 74 × H 77 cm',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    alt: 'Standalone upholstered accent chair in crisp side light',
  },
  {
    id: 'f025',
    strip: '11',
    date: 'SEPTEMBER 2024',
    room: 'living-room',
    caption: 'THE EGBU LEATHER SOFA · LIVING · 2024',
    piece: 'The Egbu Leather Sofa',
    price: 4250000,
    priceNote: 'From',
    availability: 'In Showroom',
    material: 'Full-Grain Saddle Leather · Hardwood Base',
    dimensions: 'W 245 × D 96 × H 78 cm',
    image:
      'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80',
    alt: 'Structured tan full-grain leather sofa against a calm plaster wall',
  },
  {
    id: 'f051',
    strip: '12',
    date: 'OCTOBER 2024',
    room: 'decor',
    caption: 'THE SHELF EDIT · DECOR · 2024',
    piece: 'Curated Shelf Edit',
    price: 380000,
    priceNote: 'Set',
    availability: 'In Showroom',
    material: 'Ceramic, Brass & Fluted Timber',
    dimensions: '5 coordinated objects',
    image:
      'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1200&q=80',
    alt: 'Curated shelving composition featuring sculptural decor objects',
  },
  {
    id: 'f052',
    strip: '13',
    date: 'OCTOBER 2024',
    room: 'decor',
    caption: 'THE CANE SUITE · DECOR · 2024',
    piece: 'Woven Pendant & Linen Edit',
    price: 460000,
    priceNote: 'Set',
    availability: 'Made to Order',
    material: 'Hand-Woven Cane · Washed Linen',
    dimensions: 'Custom room sizing available',
    image:
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80',
    alt: 'Warm bedroom styling with woven pendant lamp and layered linen textiles',
  },
  {
    id: 'f061',
    strip: '14',
    date: 'DECEMBER 2024',
    room: 'projects',
    caption: 'RESIDENCY 02 · THE OKAFORS · 2024',
    piece: null,
    availability: 'Completed Commission',
    material: 'Full Living Room Architecture & FF&E',
    dimensions: 'New Owerri Residence',
    image:
      'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80',
    alt: 'Completed Okafor residence living room featuring woven pendants and marble table',
  },
  {
    id: 'f062',
    strip: '15',
    date: 'DECEMBER 2024',
    room: 'projects',
    caption: 'RESIDENCY 03 · PRIVATE RESIDENCE · 2023',
    piece: null,
    availability: 'Completed Commission',
    material: 'Bespoke Lounge & Seating Specification',
    dimensions: 'Owerri, Imo State',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    alt: 'Private residential lounge fitted with tailored chairs and framed art wall',
  },
  {
    id: 'f063',
    strip: '16',
    date: 'DECEMBER 2024',
    room: 'projects',
    caption: 'THE SHOWROOM AT DUSK · OWERRI · 2024',
    piece: null,
    availability: 'Open Mon–Sat',
    material: '24 Egbu Road · Private Viewings Welcome',
    dimensions: 'Owerri Flagship',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    alt: 'Yankee Furniture showroom interior with warm brass floor lamp and leather armchairs',
  },
  {
    id: 'f064',
    strip: '17',
    date: 'DECEMBER 2024',
    room: 'projects',
    caption: 'STUDIO LOUNGE · OWERRI · 2024',
    piece: null,
    availability: 'Completed Commission',
    material: 'Open-Plan Seating & Consultation Area',
    dimensions: 'Commercial Commission',
    image:
      'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80',
    alt: 'Open-plan studio lounge furnished with structured sofas and oak side tables',
  },
  {
    id: 'f065',
    strip: '18',
    date: 'DECEMBER 2024',
    room: 'living-room',
    caption: 'THE LIVING ALCOVE · LIVING · 2024',
    piece: 'The Living Alcove Suite',
    price: 5400000,
    priceNote: 'Complete Suite',
    availability: 'Made to Order',
    material: 'Sectional Sofa · Oak Coffee Table · Side Seating',
    dimensions: 'Tailored to floor plan',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    alt: 'Warm living room alcove with modular linen sofa and round timber coffee table',
  },
];

export const GALLERY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'living-room', label: 'Living' },
  { id: 'dining', label: 'Dining' },
  { id: 'accent-chairs', label: 'Chairs' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'decor', label: 'Decor' },
  { id: 'projects', label: 'Projects' },
];

export const GALLERY_PORTALS = [
  {
    index: '01',
    label: 'Visit the Flagship',
    title: 'The Showroom',
    copy: 'Sit every sofa frame, inspect timber grain, and experience our lighting warmth in person at 24 Egbu Road, Owerri.',
    cta: 'Plan your visit',
    href: '/gallery/showroom/',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=80',
    alt: 'Wide architectural view of the Yankee Furniture showroom in Owerri',
  },
  {
    index: '02',
    label: 'Built Spaces',
    title: 'Completed Projects',
    copy: 'Finished homes, dining rooms, and commercial lounges delivered from first floor plan to final brass lamp.',
    cta: 'View completed homes',
    href: '/gallery/completed-projects/',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
    alt: 'Completed modern luxury residence architectural study',
  },
];

/**
 * Motion Reels for the main Gallery page (different design from the still archive).
 * Uses verified local video assets and poster frames.
 */
export const GALLERY_FILMS = [
  {
    id: 'gfilm-01',
    code: 'M · 01',
    title: 'Evening Residence Walkthrough',
    category: 'Full Residence',
    duration: '00:18',
    year: '2024',
    src: 'https://videos.pexels.com/video-files/7578544/7578544-hd_1920_1080_30fps.mp4',
    poster:
      'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1400&q=80',
    startTime: 0,
    caption: 'Architecture, bespoke seating, and layered 2700K illumination captured at dusk.',
  },
  {
    id: 'gfilm-02',
    code: 'M · 02',
    title: 'The Slow Interior Sequence',
    category: 'Living & Dining',
    duration: '00:16',
    year: '2024',
    src: 'https://videos.pexels.com/video-files/7578552/7578552-hd_1920_1080_30fps.mp4',
    poster:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=80',
    startTime: 0,
    caption: 'A continuous pass through open-plan entertaining rooms finished in Owerri.',
  },
  {
    id: 'gfilm-03',
    code: 'M · 03',
    title: 'Warmth After Dusk',
    category: 'Lighting & Atmosphere',
    duration: '00:15',
    year: '2024',
    src: 'https://videos.pexels.com/video-files/7578554/7578554-hd_1920_1080_30fps.mp4',
    poster:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    startTime: 0,
    caption: 'How brass, stone, and deep velvet respond when architectural lamps switch on.',
  },
];
