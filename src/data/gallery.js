/**
 * Yankee Furniture — Gallery Data Schema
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
 * Contact-sheet frames (10-gallery.md S2). Illustrative seed photography —
 * replace with the real archive shoot (open decision 2). `room` drives the
 * S3 filter; `piece`/`caption` populate the print view; `strip` groups frames
 * like film strips with dated codes.
 */
export const GALLERY_FRAMES = [
  { id: 'f021', strip: '03', date: 'MAY 2024', room: 'living-room', caption: 'THE OWERRI SOFA · LIVING · 2024', piece: 'The Owerri Sofa', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80', alt: 'Velvet sofa in a warm living room' },
  { id: 'f022', strip: '03', date: 'MAY 2024', room: 'living-room', caption: 'THE ORBIT COFFEE TABLE · LIVING · 2024', piece: 'The Orbit Coffee Table', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80', alt: 'Marble and brass coffee table' },
  { id: 'f023', strip: '03', date: 'MAY 2024', room: 'lighting', caption: 'THE POOL FLOOR LAMP · LIVING · 2023', piece: 'The Pool Floor Lamp', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', alt: 'Floor lamp casting a warm pool of light' },
  { id: 'f024', strip: '03', date: 'MAY 2024', room: 'decor', caption: 'THE TIDE BOWL · LIVING · 2023', piece: 'The Tide Bowl', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', alt: 'Carved marble bowl on a low table' },

  { id: 'f031', strip: '04', date: 'JUNE 2024', room: 'dining', caption: 'THE GATHERING TABLE · DINING · 2024', piece: 'The Gathering Table', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80', alt: 'Long oak dining table set for a meal' },
  { id: 'f032', strip: '04', date: 'JUNE 2024', room: 'dining', caption: 'CEREMONY SETTING · DINING · 2024', piece: 'Ceremony', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', alt: 'Dining setting with brass and candlelight' },
  { id: 'f033', strip: '04', date: 'JUNE 2024', room: 'lighting', caption: 'THE SOLSTICE PENDANT · DINING · 2024', piece: 'The Solstice Pendant', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', alt: 'Pendant light glowing over a table' },
  { id: 'f034', strip: '04', date: 'JUNE 2024', room: 'decor', caption: 'THE LINEN RUNNER · DINING · 2024', piece: 'The Linen Runner', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80', alt: 'Washed linen runner on timber' },

  { id: 'f041', strip: '05', date: 'AUGUST 2024', room: 'accent-chairs', caption: 'THE READER · ACCENT CHAIRS · 2024', piece: 'The Reader', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80', alt: 'Velvet accent chair beside a lamp' },
  { id: 'f042', strip: '05', date: 'AUGUST 2024', room: 'accent-chairs', caption: 'THE HOST · ACCENT CHAIRS · 2024', piece: 'The Host', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', alt: 'Linen accent chair facing the room' },
  { id: 'f043', strip: '05', date: 'AUGUST 2024', room: 'accent-chairs', caption: 'THE WINDOW · ACCENT CHAIRS · 2023', piece: 'The Window', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', alt: 'Chair in warm afternoon light' },
  { id: 'f044', strip: '05', date: 'AUGUST 2024', room: 'lighting', caption: 'THE RIM WALL SCONCE · HALL · 2023', piece: 'The Rim Wall Sconce', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80', alt: 'Wall sconce washing a wall' },

  { id: 'f051', strip: '06', date: 'OCTOBER 2024', room: 'decor', caption: 'THE ORBIT TRAY · SHELF · 2024', piece: 'The Orbit Tray', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80', alt: 'Brass tray with a circular rim' },
  { id: 'f052', strip: '06', date: 'OCTOBER 2024', room: 'decor', caption: 'THE HALO VOTIVE · SHELF · 2024', piece: 'The Halo Votive', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', alt: 'Hand-blown glass votive' },
  { id: 'f053', strip: '06', date: 'OCTOBER 2024', room: 'lighting', caption: 'THE SMALL SUN · BEDSIDE · 2024', piece: 'The Small Sun Table Lamp', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80', alt: 'Opal glass table lamp glowing' },
  { id: 'f054', strip: '06', date: 'OCTOBER 2024', room: 'decor', caption: 'THE ARC MIRROR · HALL · 2023', piece: 'The Arc Mirror', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80', alt: 'Arched brass mirror on a dark wall' },

  { id: 'f061', strip: '07', date: 'DECEMBER 2024', room: 'projects', caption: 'RESIDENCY 02 · THE OKAFORS · 2024', piece: null, image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80', alt: 'Completed living room from Residency 02' },
  { id: 'f062', strip: '07', date: 'DECEMBER 2024', room: 'projects', caption: 'RESIDENCY 03 · PRIVATE RESIDENCE · 2023', piece: null, image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80', alt: 'Completed dining room from Residency 03' },
  { id: 'f063', strip: '07', date: 'DECEMBER 2024', room: 'projects', caption: 'THE SHOWROOM AT DUSK · OWERRI · 2024', piece: null, image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80', alt: 'Showroom interior at dusk' },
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
