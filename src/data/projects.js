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
  },
];
