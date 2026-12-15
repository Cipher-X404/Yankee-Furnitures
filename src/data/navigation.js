/**
 * Yankee Furniture — Central Navigation & 13-Page Route Registry
 * Main links: Home, Collections (with dropdown), About, Gallery (with sublinks), Contact.
 */

export const NAVIGATION_GROUPS = [
  {
    id: 'home',
    index: '01',
    label: 'HOME',
    url: '/',
    initialFont: 'sans',
    previewImage:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    previewAlt: 'Yankee Furniture sculpted living space vignette',
    subLinks: [],
  },
  {
    id: 'collections',
    index: '02',
    label: 'COLLECTIONS',
    url: '/collections/',
    initialFont: 'serif',
    previewImage:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    previewAlt: 'Yankee Furniture curated luxury lounge pieces',
    subLinks: [
      { id: 'collections-living-room', label: 'Living Room', url: '/collections/living-room/' },
      { id: 'collections-dining', label: 'Dining', url: '/collections/dining/' },
      { id: 'collections-accent-chairs', label: 'Accent Chairs', url: '/collections/accent-chairs/' },
      { id: 'collections-lighting', label: 'Lighting', url: '/collections/lighting/' },
      { id: 'collections-decor', label: 'Decor', url: '/collections/decor/' },
      {
        id: 'collections-interior-design',
        label: 'Interior Design',
        url: '/collections/interior-design/',
      },
    ],
  },
  {
    id: 'about',
    index: '03',
    label: 'ABOUT',
    url: '/about/',
    initialFont: 'serif',
    previewImage:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80',
    previewAlt: 'Yankee Furnitures & Design craftsmanship study',
    subLinks: [],
  },
  {
    id: 'gallery',
    index: '04',
    label: 'GALLERY',
    url: '/gallery/',
    initialFont: 'sans',
    previewImage:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
    previewAlt: 'Yankee Furniture architectural showroom interior',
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
    previewImage:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
    previewAlt: 'Yankee Furniture studio consultation space',
    subLinks: [],
  },
];

/**
 * Flat registry of all 13 website pages for metadata, active state, and route lookup.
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
};
