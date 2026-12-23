/**
 * Yankee Furniture — Interior Design Directions & Styling Studies
 * Honest reference schemes that demonstrate how Yankee collections combine.
 * Photography depicts concept settings / styling studies and studio portraits,
 * not named private client homes; each brief invites a room commission.
 */

export const PROJECTS = [
  {
    id: 'scheme-salon-lounge',
    slug: 'scheme-salon-lounge',
    title: 'Scheme 01 — The Art-Led Living Room',
    client: 'Design Direction · Living & Salon',
    location: 'OWERRI · STYLING STUDY',
    year: '2026',
    quote: 'One painting holds the room; every fabric around it follows its lead.',
    brief:
      'A living-room direction built around original colour rather than timid neutrals — deep velvet, ' +
      'honest plaster, low honed stone, and portraiture with enough presence to start a conversation.',
    summary:
      'The Owerri Sofa in deep velvet, The Orbit Coffee Table in honed stone, warm floor lamps and an original Salon portrait as the anchor.',
    label: 'Concept setting · styling study',
    image: '/images/rooms/living-emerald.webp',
    alt: 'Deep emerald velvet corner sofa with dark glass coffee tables in a bright double-height living room',
    thumbs: [
      '/images/art/portrait-heirloom.webp',
      '/images/rooms/living-coffee-table.webp',
      '/images/rooms/lamp-floor.webp',
    ],
    thumbAlts: [
      'Oil portrait Heirloom in Ivory in an ivory wrap and walnut frame',
      'Low honed stone coffee table on a wool rug',
      'Warm floor lamp washing light across framed art',
    ],
    pieces: [
      { name: 'The Owerri Sofa', room: 'Living Room', url: '/collections/living-room/', material: 'Velvet · Hardwood frame · 5–7 weeks' },
      { name: 'The Orbit Coffee Table', room: 'Living Room', url: '/collections/living-room/', material: 'Honed travertine · 3–4 weeks' },
      { name: 'Original Paintings', room: 'Paintings & Portraits', url: '/collections/paintings/', material: 'Oil on canvas · Framed to order' },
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
    id: 'scheme-dining-light',
    slug: 'scheme-dining-light',
    title: 'Scheme 02 — The Long Evening Dining Room',
    client: 'Design Direction · Dining',
    location: 'OWERRI · STYLING STUDY',
    year: '2026',
    quote: 'Room for twelve on Saturday, easy for two on Tuesday.',
    brief:
      'A dining-room direction that stays warm at eight guests and never looks bare at two — solid oiled ' +
      'timber, sculpted seats, brushed brass light hung low, and a quiet sideboard wall.',
    summary:
      'The Gathering Table extended to 360cm, upholstered dining chairs, warm brass pendants and a timber console sideboard.',
    label: 'Concept setting · styling study',
    image: '/images/rooms/dining-ceremony.webp',
    alt: 'Round walnut dining table dressed with white flowers and olive upholstered chairs by tall windows',
    thumbs: [
      '/images/rooms/dining-everyday.webp',
      '/images/rooms/lamp-pendant-room.webp',
      '/images/rooms/dining-credenza.webp',
    ],
    thumbAlts: [
      'Light oak dining table with benches and chairs in daylight',
      'Warm brass pendants hung over the dining setting',
      'Dark fluted timber sideboard with warm timber fronts',
    ],
    pieces: [
      { name: 'The Gathering Table', room: 'Dining', url: '/collections/dining/', material: 'Solid oak or walnut · 5–7 weeks' },
      { name: 'Solstice & Dining Lighting', room: 'Lighting', url: '/collections/lighting/', material: 'Brushed brass · Warm 2700K' },
      { name: 'The Long Console', room: 'Living & Storage', url: '/collections/living-room/', material: 'Solid timber · 4–5 weeks' },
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
    id: 'scheme-portrait-study',
    slug: 'scheme-portrait-study',
    title: 'Scheme 03 — The Portrait Commission Study',
    client: 'Design Direction · Paintings & Portraits',
    location: 'OWERRI, NIGERIA',
    year: '2026',
    quote: 'Three clear photographs become an oil portrait made to last.',
    brief:
      'How a family photograph becomes a framed oil heirloom — selected colour ground, charcoal drawing, ' +
      'layered oil glazes, traditional framing with or without a linen mat, and protective crating.',
    summary:
      'Oil portraits painted to order from your photographs, alongside original paintings available directly from The Salon.',
    label: 'Oil on canvas · painted to order',
    image: '/images/art/portrait-couple.webp',
    alt: 'Oil portrait Two Become One of a couple in navy and terracotta traditional dress',
    thumbs: [
      '/images/art/portrait-mother-child.webp',
      '/images/rooms/portrait-sitting.webp',
      '/images/art/painting-terra-echoes.webp',
    ],
    thumbAlts: [
      'Original oil portrait of a mother and child in warm ochre light',
      'Portrait painting session at an easel in a studio',
      'Earth-toned abstract oil painting in ochre and umber',
    ],
    pieces: [
      { name: 'Portrait Commissions', room: 'Paintings & Portraits', url: '/collections/paintings/', material: 'Oil on canvas · Portrait sizes & custom' },
      { name: 'Original Salon Works', room: 'Paintings & Portraits', url: '/collections/paintings/#salon-wall', material: '11 works · Ready to hang' },
      { name: 'Framing & Wall Placement', room: 'Interior Design', url: '/collections/interior-design/', material: 'Mouldings · Matting · Hanging advice' },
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
 * S3 — "The File": the annotated plan of Residency 02.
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
