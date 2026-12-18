/**
 * Yankee Furniture — Projects Data Schema (12-completed-projects.md)
 * Illustrative seed data — replace with real residency records before launch
 * (open decision 2). `brief` uses the one-sentence commission format.
 */

export const PROJECTS = [
  {
    id: 'residency-02',
    slug: 'residency-02',
    title: 'Residency 02 — The Okafor Living Room',
    client: 'THE OKAFORS',
    location: 'OWERRI',
    year: '2024',
    quote: 'We asked for a living room. We got the place everyone now sits.',
    brief:
      'A living room for a family of five, built around an oversized window and a love of ' +
      'long evenings. The brief was one sentence: “Everyone should fit, nobody should perch.”',
    summary:
      'The Owerri Sofa, The Orbit Coffee Table and The Pool Floor Lamp, placed around a ' +
      'window we refused to cover.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
    alt: 'The Okafor living room in warm afternoon light',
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
  },
  {
    id: 'residency-03',
    slug: 'residency-03',
    title: 'Residency 03 — The Nwosu Dining Room',
    client: 'THE NWOSUS',
    location: 'OWERRI',
    year: '2023',
    quote: 'They drew the room around our evenings, not a mood board.',
    brief:
      'A dining room that could hold fourteen at Christmas and two on a Tuesday — without ' +
      'ever looking empty.',
    summary:
      'The Gathering Table extends 240 to 360cm; ceremony lives in the sideboard.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1600&q=80',
    alt: 'The Nwosu dining room set for an evening',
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
  },
  {
    id: 'residency-04',
    slug: 'residency-04',
    title: 'Residency 04 — The Adeyemi Reading Corner',
    client: 'THE ADEYEMIS',
    location: 'OWERRI',
    year: '2023',
    quote: 'It is the corner everyone in the house negotiates over.',
    brief: 'One corner, one chair, one lamp — and a reason to fight over it.',
    summary: 'The Reader, The Tide Bowl, and a floor lamp aimed at a page, not a room.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=80',
    alt: 'The Adeyemi reading corner with chair and lamp',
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
  },
];
