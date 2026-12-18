/**
 * Yankee Furniture — Pieces Data (03-living-room.md §7.1)
 * One record per piece, referenced by room. Illustrative seed content —
 * replace names/materials/years with real product records when available
 * (see each page's §9 open decisions).
 */

export const PIECES = [
  /* ================= Living Room ================= */
  {
    id: 'owerri-sofa',
    room: 'living-room',
    name: 'The Owerri Sofa',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'VELVET, BRUSHED BRASS', year: '2024' },
    story: 'Cut, sewn and finished by hand in Owerri. Built to grow richer with the years.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=80',
    imageAlt: 'The Owerri Sofa — velvet sofa with brushed brass legs in a warm living room',
    details: [
      { label: 'VELVET · HAND-STITCHED', focus: '50% 30%', scale: 1.35 },
      { label: 'BRUSHED BRASS LEG', focus: '20% 85%', scale: 1.6 },
      { label: 'SEAT DEPTH 62CM', focus: '50% 55%', scale: 1.25 },
    ],
    comfort: [
      {
        label: 'SEAT DEPTH · 62CM',
        title: 'Seat depth',
        line: 'Deep enough to curl up in.',
        note: '62cm of seat, tailored for slow evenings.',
        image:
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
        alt: 'Deep velvet seat cushion detail',
      },
      {
        label: 'FRAME · KILN-DRIED HARDWOOD',
        title: 'Frame',
        line: 'Kiln-dried hardwood, hand-joined.',
        note: 'Built to be repaired, not replaced.',
        image:
          'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
        alt: 'Hardwood frame joint detail',
      },
      {
        label: 'CUSHION · FEATHER-WRAPPED',
        title: 'Cushion',
        line: 'Feather-wrapped foam, tailored by hand.',
        note: 'Soft at the surface, steady underneath.',
        image:
          'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
        alt: 'Feather-wrapped cushion and stitching detail',
      },
      {
        label: 'FABRIC · VELVET',
        title: 'Fabric',
        line: 'Velvet that catches the light.',
        note: 'Performance velvet, made for real homes.',
        image:
          'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
        alt: 'Velvet fabric catching warm light',
      },
    ],
  },
  {
    id: 'orbit-coffee-table',
    room: 'living-room',
    name: 'The Orbit Coffee Table',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'MARBLE, BRUSHED BRASS', year: '2024' },
    story: 'A stone that steadies the room and a rim that warms it.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Marble and brass coffee table',
  },
  {
    id: 'ember-side-chair',
    room: 'living-room',
    name: 'The Ember Side Chair',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'VELVET, OAK', year: '2024' },
    story: 'A quiet extra seat that never looks like an afterthought.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Velvet side chair with oak legs',
  },
  {
    id: 'dune-rug',
    room: 'living-room',
    name: 'The Dune Rug',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'WOOL, LINEN', year: '2023' },
    story: 'Hand-loomed in soft neutrals — the ground the room stands on.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Hand-loomed wool rug in a warm neutral tone',
  },
  {
    id: 'long-console',
    room: 'living-room',
    name: 'The Long Console',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'SOLID OAK', year: '2023' },
    story: 'Low, long, and honest — the wall that holds the room together.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Long solid oak console against a warm wall',
  },

  /* ================= Dining ================= */
  {
    id: 'gathering-table',
    room: 'dining',
    name: 'The Gathering Table',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'SOLID OAK', year: '2024' },
    story: 'Joined, oiled, and left to age honestly.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1800&q=80',
    imageAlt: 'The Gathering Table — long solid oak dining table',
    details: [
      { label: 'SEATS 6 · 240CM', focus: '50% 50%', scale: 1 },
      { label: 'SEATS 8 · 300CM', focus: '50% 50%', scale: 1.18 },
      { label: 'SEATS 10 · 360CM', focus: '50% 50%', scale: 1.35 },
    ],
    courses: [
      {
        label: 'COURSE 01 · THE EXTENSION',
        title: 'The Extension',
        line: 'Leaves slide away. 240cm becomes 360cm in seconds.',
        note: 'Seats 6 to 10, without moving the room.',
        image:
          'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
        alt: 'Dining table extension leaf detail',
      },
      {
        label: 'COURSE 02 · THE SEATS',
        title: 'The Seats',
        line: 'Sculpted chairs, upholstered by hand. No one leaves early.',
        note: 'Upholstered in linen or velvet.',
        image:
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
        alt: 'Upholstered dining chairs around a timber table',
      },
      {
        label: 'COURSE 03 · THE SURFACE',
        title: 'The Surface',
        line: 'Solid oak, oiled — stains wipe, scratches soften.',
        note: 'A surface that improves with use.',
        image:
          'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
        alt: 'Oiled oak surface grain detail',
      },
      {
        label: 'COURSE 04 · THE LIGHT',
        title: 'The Light',
        line: 'Pendants hung low. Faces lit, food glowing.',
        note: 'See the Light Rooms for pendants made for this table.',
        image:
          'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
        alt: 'Low pendant light glowing over a dining table',
      },
    ],
  },
  {
    id: 'everyday-setting',
    room: 'dining',
    name: 'Everyday',
    isSetting: true,
    pieces: 'TABLE · 4 CHAIRS · SIDEBOARD',
    story: 'For Tuesday. Oak, linen, and light.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1600&q=80',
    imageAlt: 'Everyday dining setting with oak table and linen chairs',
  },
  {
    id: 'ceremony-setting',
    room: 'dining',
    name: 'Ceremony',
    isSetting: true,
    pieces: 'TABLE · 6 CHAIRS · CANDLELIGHT',
    story: 'For the people who matter. Marble, brass, and candlelight.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80',
    imageAlt: 'Ceremony dining setting with brass and candlelight',
  },
  {
    id: 'feast-setting',
    room: 'dining',
    name: 'Feast',
    isSetting: true,
    pieces: 'EXTENDED TABLE · 12 CHAIRS · SIDEBOARD',
    story: 'For twelve. The table extended, the room full.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
    imageAlt: 'Extended dining table set for twelve guests',
  },

  /* ================= Accent Chairs ================= */
  {
    id: 'the-reader',
    room: 'accent-chairs',
    name: 'The Reader',
    voice: 'I was made for lamplight and long chapters.',
    role: 'The reading corner.',
    specs: 'W 68CM · D 72CM · VELVET',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'VELVET, OAK', year: '2024' },
    story: 'The reading corner, given a seat.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'The Reader — velvet accent chair beside a lamp',
    setting: {
      line: 'By the lamp, with the books.',
      image:
        'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
      alt: 'Reading corner with lamp, books and the chair',
    },
  },
  {
    id: 'the-host',
    room: 'accent-chairs',
    name: 'The Host',
    voice: 'I face the room. I start the conversation.',
    role: 'The conversation pit.',
    specs: 'W 74CM · D 70CM · LINEN',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'LINEN, BRUSHED BRASS', year: '2024' },
    story: 'Built to face people, not screens.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'The Host — linen accent chair facing the room',
    setting: {
      line: 'Facing the sofa, starting the evening.',
      image:
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
      alt: 'Conversation area with the chair facing a sofa',
    },
  },
  {
    id: 'the-window',
    room: 'accent-chairs',
    name: 'The Window',
    voice: 'I sit where the light lands at four.',
    role: 'The window seat.',
    specs: 'W 66CM · D 74CM · LINEN',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'LINEN, OAK', year: '2023' },
    story: 'Oriented around the afternoon.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'The Window — linen chair in warm afternoon light',
    setting: {
      line: 'Where the four o’clock light lands.',
      image:
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
      alt: 'Chair beside a window in afternoon light',
    },
  },
  {
    id: 'the-quiet-one',
    room: 'accent-chairs',
    name: 'The Quiet One',
    voice: 'I don’t match. I belong.',
    role: 'The unexpected corner.',
    specs: 'W 70CM · D 68CM · RATTAN, VELVET',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'RATTAN, VELVET', year: '2024' },
    story: 'The one that makes the room look collected.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'The Quiet One — rattan and velvet accent chair',
    setting: {
      line: 'The corner that needed a secret.',
      image:
        'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
      alt: 'Unexpected corner styled with the chair',
    },
  },

  /* ================= Lighting ================= */
  {
    id: 'solstice-pendant',
    room: 'lighting',
    name: 'The Solstice Pendant',
    type: 'Pendant',
    material: 'BRUSHED BRASS',
    kelvin: '2700K',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'BRUSHED BRASS, OPAL GLASS', year: '2024' },
    story: 'Warm as late sun. Hung low over tables.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Brass pendant light with opal glass shade',
  },
  {
    id: 'constellation-chandelier',
    room: 'lighting',
    name: 'The Constellation Chandelier',
    type: 'Chandelier',
    material: 'BRUSHED BRASS',
    kelvin: '12 ARMS',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'BRUSHED BRASS', year: '2024' },
    story: 'A constellation you can dim.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Multi-arm brass chandelier glowing softly',
  },
  {
    id: 'pool-floor-lamp',
    room: 'lighting',
    name: 'The Pool Floor Lamp',
    type: 'Floor lamp',
    material: 'BRUSHED BRASS',
    kelvin: 'HEIGHT 168CM',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'BRUSHED BRASS, LINEN SHADE', year: '2023' },
    story: 'A pool of light that follows the chair.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Brass floor lamp casting a warm pool of light',
  },
  {
    id: 'small-sun-table-lamp',
    room: 'lighting',
    name: 'The Small Sun Table Lamp',
    type: 'Table lamp',
    material: 'OPAL GLASS',
    kelvin: 'OPAL GLASS',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'OPAL GLASS, BRASS', year: '2024' },
    story: 'Small suns for shelves and bedside tables.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Opal glass table lamp glowing on a shelf',
  },
  {
    id: 'rim-wall-sconce',
    room: 'lighting',
    name: 'The Rim Wall Sconce',
    type: 'Wall sconce',
    material: 'BRUSHED BRASS',
    kelvin: '2700K',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'BRUSHED BRASS', year: '2023' },
    story: 'Light that washes the wall, not the room.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Brass wall sconce washing a wall with warm light',
  },

  /* ================= Decor ================= */
  {
    id: 'orbit-tray',
    room: 'decor',
    name: 'The Orbit Tray',
    type: 'Tray',
    specimen: '03',
    material: 'BRUSHED BRASS',
    label: 'SPECIMEN 03 · BRUSHED BRASS',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'BRUSHED BRASS', year: '2024' },
    story: 'A brass circle that gathers the small things.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Brushed brass tray with a circular rim',
  },
  {
    id: 'still-vase',
    room: 'decor',
    name: 'The Still Vase',
    type: 'Vase',
    specimen: '01',
    material: 'STONEWARE',
    label: 'SPECIMEN 01 · STONEWARE',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'STONEWARE', year: '2024' },
    story: 'Thrown slow, glazed quiet.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Stoneware vase with a soft matte glaze',
  },
  {
    id: 'arc-mirror',
    room: 'decor',
    name: 'The Arc Mirror',
    type: 'Mirror',
    specimen: '02',
    material: 'BRASS',
    label: 'SPECIMEN 02 · BRASS',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'BRASS, GLASS', year: '2023' },
    story: 'An arch of light for a tired wall.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Arched brass-framed mirror on a dark wall',
  },
  {
    id: 'ember-candle-holder',
    room: 'decor',
    name: 'The Ember Candle Holder',
    type: 'Candle holder',
    specimen: '04',
    material: 'BRASS',
    label: 'SPECIMEN 04 · BRASS',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'BRUSHED BRASS', year: '2024' },
    story: 'Small fire, well framed.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Brass candle holder with a lit candle',
  },
  {
    id: 'tide-bowl',
    room: 'decor',
    name: 'The Tide Bowl',
    type: 'Bowl',
    specimen: '05',
    material: 'MARBLE',
    label: 'SPECIMEN 05 · MARBLE',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'MARBLE', year: '2023' },
    story: 'Carved from one piece. Holds whatever the day drops in it.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Carved marble bowl on a low table',
  },
  {
    id: 'column-sculpture',
    room: 'decor',
    name: 'The Column Sculpture',
    type: 'Sculpture',
    specimen: '06',
    material: 'STONE',
    label: 'SPECIMEN 06 · STONE',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'STONE', year: '2024' },
    story: 'A quiet column. It makes the shelf look taller.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Stone column sculpture on a styled shelf',
  },
  {
    id: 'linen-runner',
    room: 'decor',
    name: 'The Linen Runner',
    type: 'Textile',
    specimen: '07',
    material: 'LINEN',
    label: 'SPECIMEN 07 · LINEN',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'LINEN', year: '2024' },
    story: 'Washed linen, long enough to matter.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Washed linen runner across a timber surface',
  },
  {
    id: 'halo-votive',
    room: 'decor',
    name: 'The Halo Votive',
    type: 'Votive',
    specimen: '08',
    material: 'GLASS',
    label: 'SPECIMEN 08 · GLASS',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'HAND-BLOWN GLASS', year: '2024' },
    story: 'Hand-blown glass that makes candlelight kinder.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Hand-blown glass votive with a soft glow',
  },
  {
    id: 'horizon-frame',
    room: 'decor',
    name: 'The Horizon Frame',
    type: 'Frame',
    specimen: '09',
    material: 'OAK',
    label: 'SPECIMEN 09 · OAK',
    provenance: { maker: 'YANKEE WORKSHOP', material: 'SOLID OAK', year: '2023' },
    story: 'Solid oak, thin enough to disappear behind the photograph.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Thin solid oak picture frame',
  },
];

/** Pieces belonging to a room (order preserved). */
export function piecesByRoom(room) {
  return PIECES.filter((piece) => piece.room === room);
}

/** Piece lookup by id. */
export function pieceById(id) {
  return PIECES.find((piece) => piece.id === id) || null;
}
