/**
 * Yankee Furniture — Cinematic Hero Scene Data
 * Structured, easily editable editorial copy and scroll-timeline windows
 * synchronized to the scrubbed hero film in public/videos/ (8.0s, 24fps).
 */

export const HERO_MEDIA = {
  videoPath: 'videos/Luxury_mansion_walkthrough_scrub.mp4',
  posterPath: 'images/hero-mansion-poster.jpg',
  aspectRatio: '16 / 9',
  durationSeconds: 8.0,
  scrollDistanceDesktop: 2400,
  scrollDistanceMobile: 1600,
};

export const HERO_SCENES = [
  {
    id: 'first-impression',
    chapter: '01',
    label: 'The First Impression',
    eyebrow: 'Yankee Furniture · Architectural Living',
    headlineLines: ['Where good furniture', 'makes home feel right.'],
    supportingText:
      'Solid timber furniture, original paintings and rooms drawn to be lived in. Built in Owerri, delivered and placed in your home.',
    layout: 'left',
    typographyMode: 'line-masked',
    timeline: {
      enterStart: 0.0,
      enterEnd: 0.05,
      exitStart: 0.17,
      exitEnd: 0.23,
    },
    ctas: [
      {
        label: 'Browse the Rooms',
        route: '/collections/',
        variant: 'primary',
      },
      {
        label: 'Enter The Salon',
        route: '/collections/paintings/',
        variant: 'secondary',
      },
    ],
  },
  {
    id: 'the-approach',
    chapter: '02',
    label: 'The Approach',
    eyebrow: '02 · The Approach',
    headlineLines: ['Everything considered', 'before you arrive.'],
    supportingText:
      'Every proportion and warm edge is considered long before you reach the threshold — the building and the furniture speaking the same quiet language.',
    layout: 'left-lower',
    typographyMode: 'split-words',
    timeline: {
      enterStart: 0.25,
      enterEnd: 0.31,
      exitStart: 0.38,
      exitEnd: 0.43,
    },
    ctas: [],
  },
  {
    id: 'the-entrance',
    chapter: '03',
    label: 'The Entrance',
    eyebrow: '03 · The Entrance',
    headlineLines: ['An Invitation', 'Inside.'],
    supportingText:
      'Hand-finished stone, soft amber light, and honest detail waiting just beyond the open door.',
    layout: 'minimal-corner',
    typographyMode: 'letter-spacing',
    timeline: {
      enterStart: 0.45,
      enterEnd: 0.51,
      exitStart: 0.57,
      exitEnd: 0.62,
    },
    ctas: [],
  },
  {
    id: 'interior-reveal',
    chapter: '04',
    label: 'The Interior Reveal',
    eyebrow: '04 · The Living Room',
    headlineLines: ['Designed to', 'Be Lived In.'],
    supportingText:
      'Veined marble, tailored upholstery, and warm brushed brass—each piece chosen to belong together and grow richer with the years.',
    layout: 'editorial-left',
    typographyMode: 'masked-editorial',
    timeline: {
      enterStart: 0.64,
      enterEnd: 0.70,
      exitStart: 0.77,
      exitEnd: 0.82,
    },
    ctas: [],
  },
  {
    id: 'the-everyday',
    chapter: '05',
    label: 'The Everyday',
    eyebrow: '05 · The Everyday',
    headlineLines: ['Make Room for', 'Living.'],
    supportingText:
      'Step into our collection of solid timber furniture, lighting and original paintings, made to order for how you live.',
    layout: 'finale-left',
    typographyMode: 'split-gradual',
    timeline: {
      enterStart: 0.84,
      enterEnd: 0.92,
      exitStart: null,
      exitEnd: null,
    },
    ctas: [
      {
        label: 'Browse the Rooms',
        route: '/collections/',
        variant: 'primary',
      },
      {
        label: 'See Interior Design',
        route: '/collections/interior-design/',
        variant: 'secondary',
      },
    ],
  },
];
