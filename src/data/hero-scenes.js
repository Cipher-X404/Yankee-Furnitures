/**
 * Yankee Furniture — Cinematic Hero Scene Data
 * Structured, easily editable editorial copy and scroll-timeline windows
 * synchronized to public/videos/Luxury_mansion_walkthrough_27b6578e.mp4 (8.0s, 24fps).
 */

export const HERO_MEDIA = {
  videoPath: 'videos/Luxury_mansion_walkthrough_27b6578e.mp4',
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
    headlineLines: ['Where Quiet Luxury', 'Feels Like Home.'],
    supportingText:
      'Furniture with presence and rooms with warmth—crafted for slow mornings, unhurried evenings, and the life that happens in between.',
    layout: 'left',
    typographyMode: 'line-masked',
    timeline: {
      enterStart: 0.0,
      enterEnd: 0.05,
      exitStart: 0.17,
      exitEnd: 0.23,
    },
    ctas: [],
  },
  {
    id: 'the-approach',
    chapter: '02',
    label: 'The Approach',
    eyebrow: '02 · The Approach',
    headlineLines: ['Beyond', 'Ordinary Living.'],
    supportingText:
      'Every proportion, shadow, and warm edge is considered long before you reach the threshold—architecture and furniture speaking the same quiet language.',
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
    id: 'living-experience',
    chapter: '05',
    label: 'The Living Experience',
    eyebrow: '05 · The Experience',
    headlineLines: ['Make Room for', 'the Exceptional.'],
    supportingText:
      'Step into our world of heirloom-grade furniture and bespoke interiors, shaped around the rhythm of how you live.',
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
        label: 'Explore Our Collections',
        route: '/collections/',
        variant: 'primary',
      },
      {
        label: 'Discover Our Interior Design',
        route: '/collections/interior-design/',
        variant: 'secondary',
      },
    ],
  },
];
