/**
 * Yankee Furniture — Central Navigation & Route Registry
 * Main links: Home, Collections (with submenu of all seven offerings),
 * About, Gallery (with sublinks), Contact.
 */

export const NAVIGATION_GROUPS = [
  {
    id: 'home',
    index: '01',
    label: 'HOME',
    url: '/',
    initialFont: 'sans',
    previewImage: '/images/rooms/living-hero.webp',
    previewAlt: 'Contemporary living room with ivory sofas beside floor-to-ceiling garden windows',
    subLinks: [],
  },
  {
    id: 'collections',
    index: '02',
    label: 'COLLECTIONS',
    url: '/collections/',
    initialFont: 'serif',
    previewImage: '/images/rooms/living-alcove-portrait.webp',
    previewAlt: 'Emerald velvet sofa inside a warm plaster alcove with arched niches',
    subLinks: [
      {
        id: 'collections-living-room',
        index: '02.01',
        label: 'Living Room',
        url: '/collections/living-room/',
        previewImage: '/images/rooms/living-alcove-portrait.webp',
        previewAlt: 'Emerald velvet sofa inside a warm plaster alcove',
      },
      {
        id: 'collections-dining',
        index: '02.02',
        label: 'Dining',
        url: '/collections/dining/',
        previewImage: '/images/rooms/dining-ceremony.webp',
        previewAlt: 'Round walnut dining table dressed with white flowers',
      },
      {
        id: 'collections-accent-chairs',
        index: '02.03',
        label: 'Accent Chairs',
        url: '/collections/accent-chairs/',
        previewImage: '/images/rooms/chair-window.webp',
        previewAlt: 'Hand-woven rattan accent chair with linen cushion',
      },
      {
        id: 'collections-lighting',
        index: '02.04',
        label: 'Lighting',
        url: '/collections/lighting/',
        previewImage: '/images/rooms/lamp-pendant.webp',
        previewAlt: 'Brushed brass pendant glowing against warm plaster',
      },
      {
        id: 'collections-decor',
        index: '02.05',
        label: 'Decor',
        url: '/collections/decor/',
        previewImage: '/images/rooms/shelf-styled.webp',
        previewAlt: 'Timber shelves styled with ceramics and woven objects',
      },
      {
        id: 'collections-paintings',
        index: '02.07',
        label: 'Paintings & Portraits',
        url: '/collections/paintings/',
        previewImage: '/images/art/portrait-regal.webp',
        previewAlt: 'Original oil painting The Amber Gele in a moulding frame',
        previewFit: 'contain',
      },
      {
        id: 'collections-interior-design',
        index: '02.08',
        label: 'Interior Design',
        url: '/collections/interior-design/',
        previewImage: '/images/rooms/material-swatches.webp',
        previewAlt: 'Design studio material samples laid out on a worktable',
      },
    ],
  },
  {
    id: 'about',
    index: '03',
    label: 'ABOUT',
    url: '/about/',
    initialFont: 'serif',
    previewImage: '/images/rooms/dining-table.webp',
    previewAlt: 'Solid walnut dining table surrounded by handcrafted upholstered chairs',
    subLinks: [],
  },
  {
    id: 'gallery',
    index: '04',
    label: 'GALLERY',
    url: '/gallery/',
    initialFont: 'sans',
    previewImage: '/images/rooms/foyer-chandelier.webp',
    previewAlt: 'Architectural double-height lounge interior with sculptural chandelier',
    subLinks: [
      { id: 'gallery-showroom', label: 'Showroom', url: '/gallery/showroom/' },
      {
        id: 'gallery-completed-projects',
        label: 'Completed Projects',
        url: '/gallery/completed-projects/',
      },
    ],
  },
  {
    id: 'contact',
    index: '05',
    label: 'CONTACT',
    url: '/contact/',
    initialFont: 'sans',
    previewImage: '/images/rooms/material-swatches.webp',
    previewAlt: 'Interior design consultation flat lay of fabric and stone samples in sunlight',
    subLinks: [],
  },
];

/**
 * Flat registry of website pages for metadata, active state, and route lookup.
 */
export const PAGES_REGISTRY = {
  home: { id: 'home', groupId: 'home', label: 'Home', url: '/' },
  collections: {
    id: 'collections',
    groupId: 'collections',
    label: 'Collections',
    url: '/collections/',
  },
  'collections-living-room': {
    id: 'collections-living-room',
    groupId: 'collections',
    label: 'Living Room',
    url: '/collections/living-room/',
  },
  'collections-dining': {
    id: 'collections-dining',
    groupId: 'collections',
    label: 'Dining',
    url: '/collections/dining/',
  },
  'collections-accent-chairs': {
    id: 'collections-accent-chairs',
    groupId: 'collections',
    label: 'Accent Chairs',
    url: '/collections/accent-chairs/',
  },
  'collections-lighting': {
    id: 'collections-lighting',
    groupId: 'collections',
    label: 'Lighting',
    url: '/collections/lighting/',
  },
  'collections-decor': {
    id: 'collections-decor',
    groupId: 'collections',
    label: 'Decor',
    url: '/collections/decor/',
  },
  'collections-paintings': {
    id: 'collections-paintings',
    groupId: 'collections',
    label: 'Paintings & Portraits',
    url: '/collections/paintings/',
  },
  'collections-interior-design': {
    id: 'collections-interior-design',
    groupId: 'collections',
    label: 'Interior Design',
    url: '/collections/interior-design/',
  },
  about: { id: 'about', groupId: 'about', label: 'About', url: '/about/' },
  gallery: { id: 'gallery', groupId: 'gallery', label: 'Gallery', url: '/gallery/' },
  'gallery-showroom': {
    id: 'gallery-showroom',
    groupId: 'gallery',
    label: 'Showroom',
    url: '/gallery/showroom/',
  },
  'gallery-completed-projects': {
    id: 'gallery-completed-projects',
    groupId: 'gallery',
    label: 'Completed Projects',
    url: '/gallery/completed-projects/',
  },
  contact: { id: 'contact', groupId: 'contact', label: 'Contact', url: '/contact/' },
  'not-found': { id: 'not-found', groupId: 'not-found', label: 'Not Found', url: '/404/' },
};
