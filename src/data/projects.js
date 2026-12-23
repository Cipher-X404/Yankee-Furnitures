/**
 * Yankee Furniture — Projects Data Schema (12-completed-projects.md)
 * Illustrative seed data — replace with real residency records before launch
 * (open decision 2). `brief` uses the one-sentence commission format.
 *
 * The Completed Projects page is built as a BEFORE · AFTER sheet: every
 * residency carries the empty room it started as (`before`) alongside the
 * finished one (`image`), plus the handover note, the scope of works, the
 * lead time and the direction the transformation is drawn in (`split`).
 */

export const PROJECTS = [
  {
    id: 'residency-02',
    slug: 'residency-02',
    index: '02',
    title: 'Residency 02 — The Okafor Living Room',
    short: 'The Okafor Living Room',
    client: 'THE OKAFORS',
    location: 'OWERRI',
    year: '2024',
    span: '11 WEEKS',
    quote: 'We asked for a living room. We got the place everyone now sits.',
    brief:
      'A living room for a family of five, built around an oversized window and a love of ' +
      'long evenings. The brief was one sentence: “Everyone should fit, nobody should perch.”',
    handover:
      'Handed over as a bare shell — screed floor, two sockets, one window nobody had ' +
      'decided what to do with.',
    scope: [
      'Full room architecture · seating plan',
      'Three-piece seating group · 42cm seat heights',
      'Lighting drawn for the evening, not the ceiling',
    ],
    summary:
      'The Owerri Sofa, The Orbit Coffee Table and The Pool Floor Lamp, placed around a ' +
      'window we refused to cover.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
    alt: 'The Okafor living room in warm afternoon light',
    before:
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80',
    beforeAlt: 'The Okafor living room as it was handed over — an empty, unfurnished shell',
    thumbs: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
    ],
    thumbAlts: ['Orbit Coffee Table detail', 'Pool Floor Lamp in the corner', 'Tide Bowl on the table'],
    pieces: [
      { name: 'The Owerri Sofa', room: 'Living Room', url: '/collections/living-room/', material: 'Rust velvet · Iroko plinth' },
      { name: 'The Orbit Coffee Table', room: 'Living Room', url: '/collections/living-room/', material: 'Carrara marble · Brushed brass' },
      { name: 'The Pool Floor Lamp', room: 'Lighting', url: '/collections/lighting/', material: 'Brushed brass · Opal glass' },
    ],
    treatment: 'featured',
    split: 'ltr',
    area: '74 m²',
    discipline: 'Full Living Architecture & FF&E',
    film: {
      src: 'https://videos.pexels.com/video-files/7578546/7578546-hd_1920_1080_30fps.mp4',
      poster:
        'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
      duration: '00:24',
      startTime: 0,
      title: 'The Okafor Living Room — Dusk Walkthrough',
      note: 'Captured at dusk with 2700K lamplight across the velvet seating group and honed marble table.',
    },
  },
  {
    id: 'residency-03',
    slug: 'residency-03',
    index: '03',
    title: 'Residency 03 — The Nwosu Dining Room',
    short: 'The Nwosu Dining Room',
    client: 'THE NWOSUS',
    location: 'OWERRI',
    year: '2023',
    span: '9 WEEKS',
    quote: 'They drew the room around our evenings, not a mood board.',
    brief:
      'A dining room that could hold fourteen at Christmas and two on a Tuesday — without ' +
      'ever looking empty.',
    handover:
      'A long, narrow room with a pressed-tin ceiling, a single pendant drop and no ' +
      'ceremony whatsoever.',
    scope: [
      'Extending table study · 240 to 360cm',
      'Pendant drop re-drawn on the axis of the table',
      'Sideboard ceremony wall · mirror + storage',
    ],
    summary:
      'The Gathering Table extends 240 to 360cm; ceremony lives in the sideboard.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1600&q=80',
    alt: 'The Nwosu dining room set for an evening',
    before:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=80',
    beforeAlt: 'The Nwosu dining room before the commission — an empty room with a bare drop',
    thumbs: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    ],
    thumbAlts: ['Table detail with linen', 'Sideboard with the Arc Mirror', 'Solstice Pendant over the table'],
    pieces: [
      { name: 'The Gathering Table', room: 'Dining', url: '/collections/dining/', material: 'Iroko · Hand-rubbed oil' },
      { name: 'The Solstice Pendant', room: 'Lighting', url: '/collections/lighting/', material: 'Brushed brass · Linen diffuser' },
      { name: 'The Arc Mirror', room: 'Decor', url: '/collections/decor/', material: 'Antique brass · Fluted oak' },
    ],
    treatment: 'register',
    split: 'rtl',
    area: '48 m²',
    discipline: 'Bespoke Dining & Lighting Plan',
    film: {
      src: 'https://videos.pexels.com/video-files/5744424/5744424-hd_1920_1080_30fps.mp4',
      poster:
        'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1600&q=80',
      duration: '00:18',
      startTime: 0,
      title: 'The Nwosu Dining Room — Proportion Study',
      note: 'A slow axial pan tracing the solid oak table axis, suspended brass pendant, and evening light.',
    },
  },
  {
    id: 'residency-04',
    slug: 'residency-04',
    index: '04',
    title: 'Residency 04 — The Adeyemi Reading Corner',
    short: 'The Adeyemi Reading Corner',
    client: 'THE ADEYEMIS',
    location: 'OWERRI',
    year: '2023',
    span: '6 WEEKS',
    quote: 'It is the corner everyone in the house negotiates over.',
    brief: 'One corner, one chair, one lamp — and a reason to fight over it.',
    handover:
      'A dead corner behind a door swing. Everybody walked past it; nobody sat in it.',
    scope: [
      'Corner claimed from the door swing',
      'One chair, one bowl, one lamp aimed at pages',
      'A shelf drawn within arm’s reach of the seat',
    ],
    summary: 'The Reader, The Tide Bowl, and a floor lamp aimed at a page, not a room.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=80',
    alt: 'The Adeyemi reading corner with chair and lamp',
    before:
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80',
    beforeAlt: 'The Adeyemi corner before the commission — a bare wall behind the door swing',
    thumbs: [
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
    ],
    thumbAlts: ['The Reader chair detail', 'The Tide Bowl on a side table'],
    pieces: [
      { name: 'The Reader', room: 'Accent Chairs', url: '/collections/accent-chairs/', material: 'Forest velvet · Walnut' },
      { name: 'The Tide Bowl', room: 'Decor', url: '/collections/decor/', material: 'Carved marble' },
    ],
    treatment: 'register',
    split: 'btt',
    area: '18 m²',
    discipline: 'Private Lounge & Corner Study',
    film: {
      src: 'https://videos.pexels.com/video-files/3769951/3769951-hd_1920_1080_25fps.mp4',
      poster:
        'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1600&q=80',
      duration: '00:12',
      startTime: 0,
      title: 'The Adeyemi Corner — Quiet Hours',
      note: 'Afternoon daylight moving across walnut timber, forest velvet, and brushed brass.',
    },
  },
];

/**
 * S3 — “The File”: the annotated plan of Residency 02.
 * `callout` is the number that ties a mark on the drawing to the note list.
 * The plan geometry itself lives in the drawing component.
 */
export const PROJECT_PLAN = {
  title: 'The Okafor Living Room',
  eyebrow: 'THE FILE · RESIDENCY 02, DISSECTED',
  scale: 'PLAN · 1:50 · NOT TO SCALE',
  dimension: '11,200 MM',
  brief:
    'Everything that was decided, drawn in one room. The window stays naked, the sofa faces ' +
    'it first, and the lamp is aimed at pages — not ceilings.',
  elements: [
    { callout: '01', name: 'The Owerri Sofa' },
    { callout: '02', name: 'The Orbit Coffee Table' },
    { callout: '03', name: 'The Pool Floor Lamp' },
  ],
  notes: [
    'THE WINDOW STAYS NAKED · THE SOFA FACES IT FIRST',
    'SEAT HEIGHTS MATCHED ACROSS ALL THREE SEATS · 42CM',
    'LAMP AIMED AT PAGES, NOT CEILINGS',
  ],
};

/**
 * S4 — the commission ledger: how a residency is made, in four moves.
 */
export const COMMISSION_STEPS = [
  { index: '01', label: 'CONVERSATION', copy: 'One room, one afternoon. We measure the light before we measure anything else.' },
  { index: '02', label: 'DRAWING', copy: 'A plan you can argue with — seating, sightlines, and where the lamp will actually be.' },
  { index: '03', label: 'MAKING', copy: 'Iroko, velvet, brass. Our workshop, our joiners, no middlemen between the drawing and the room.' },
  { index: '04', label: 'PLACEMENT', copy: 'We arrive, we place, we adjust. Then we leave you the room to live in.' },
];

/**
 * Screening Room reels — curated video studies for Completed Projects.
 * Uses local MP4 walkthrough assets and local poster frames for instant playback.
 */
export const PROJECT_FILMS = [
  {
    id: 'film-residence-walkthrough',
    index: 'Reel 01',
    title: 'Twilight Architectural Walkthrough',
    project: 'The Okafor Living Room',
    location: 'New Owerri · 2024',
    duration: '00:24',
    format: 'HD · Motion Study',
    src: 'https://videos.pexels.com/video-files/7578546/7578546-hd_1920_1080_30fps.mp4',
    poster:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=80',
    startTime: 0,
    summary:
      'From the stone threshold into the main salon as copper fixtures take over from fading daylight.',
  },
  {
    id: 'film-interior-sequence',
    index: 'Reel 02',
    title: 'Room-by-Room Spatial Sequence',
    project: 'The Nwosu Dining Room',
    location: 'Owerri · 2023',
    duration: '00:18',
    format: 'HD · Director Cut',
    src: 'https://videos.pexels.com/video-files/5744424/5744424-hd_1920_1080_30fps.mp4',
    poster:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1400&q=80',
    startTime: 0,
    summary:
      'Continuous camera movement showing how dining, lounge, and circulation align along one quiet axis.',
  },
  {
    id: 'film-evening-light',
    index: 'Reel 03',
    title: 'Material & Evening Lamplight Study',
    project: 'The Adeyemi Reading Corner',
    location: 'Owerri · 2023',
    duration: '00:12',
    format: 'HD · Detail Reel',
    src: 'https://videos.pexels.com/video-files/3769951/3769951-hd_1920_1080_25fps.mp4',
    poster:
      'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1400&q=80',
    startTime: 0,
    summary:
      'Close study of timber reflections, brass warmth, and deep upholstery once the sun drops below the sill.',
  },
];
