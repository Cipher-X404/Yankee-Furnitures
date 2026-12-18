/**
 * Yankee Furniture — Collections Data Schema
 */

export const COLLECTION_CATEGORIES = [
  { id: 'collections-living-room', slug: 'living-room', url: '/collections/living-room/' },
  { id: 'collections-dining', slug: 'dining', url: '/collections/dining/' },
  { id: 'collections-accent-chairs', slug: 'accent-chairs', url: '/collections/accent-chairs/' },
  { id: 'collections-lighting', slug: 'lighting', url: '/collections/lighting/' },
  { id: 'collections-decor', slug: 'decor', url: '/collections/decor/' },
  {
    id: 'collections-interior-design',
    slug: 'interior-design',
    url: '/collections/interior-design/',
  },
];

/**
 * Provenance pieces featured on the Home "Proof" strip (01-home-index.md S4).
 * Illustrative seed data — replace names/materials/images with real product
 * records when available (see 01-home-index.md §9, open decision 3).
 */
export const PROVENANCE_PIECES = [
  {
    id: 'owerri-sofa',
    name: 'The Owerri Sofa',
    provenance: {
      maker: 'YANKEE WORKSHOP',
      material: 'VELVET, BRUSHED BRASS',
      year: '2024',
    },
    story: 'Cut, sewn and finished by hand in Owerri. Built to grow richer with the years.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Velvet sofa with brushed brass details in a warm living room vignette',
  },
  {
    id: 'solstice-lamp',
    name: 'The Solstice Lamp',
    provenance: {
      maker: 'YANKEE WORKSHOP',
      material: 'BRUSHED BRASS, OPAL GLASS',
      year: '2024',
    },
    story: 'Turned and brushed until it glows without light. Wired to dim with the evening.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Brass and opal glass lamp glowing in a softly lit interior',
  },
  {
    id: 'gathering-table',
    name: 'The Gathering Table',
    provenance: {
      maker: 'YANKEE WORKSHOP',
      material: 'SOLID OAK',
      year: '2023',
    },
    story: 'Joined, oiled, and left to age honestly. Made to hold every meal that matters.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Solid oak dining table with visible hand-finished grain',
  },
];
