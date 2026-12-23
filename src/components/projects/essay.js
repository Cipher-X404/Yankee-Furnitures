/**
 * Yankee Furniture — Completed Projects S3–S4 (Design direction study + invite)
 * S3: one direction in detail — notes, framed references, pieces and principle.
 * Art references use framedArt (natural ratio, full colour, never parallax-shifted).
 * S4: start a commission (light band with high-contrast links).
 */

import { createElement } from '@utils/dom.js';
import { gsap } from '@animations/gsap-config.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { PROJECTS } from '@data/projects.js';
import { ARTWORKS } from '@data/artworks.js';
import { PIECES } from '@data/pieces.js';
import { formatNaira } from '@utils/format.js';
import { localImg, framedArt } from '@components/collection-worlds/shared.js';

const ART_BY_IMAGE = new Map(ARTWORKS.map((art) => [art.image, art]));
const PIECE_BY_NAME = new Map(PIECES.map((piece) => [piece.name, piece]));

const NOTES = [
  'The window stays open · the sofa faces it first',
  'Seat heights matched across seating · around 42 cm',
  'Warm 2700K light aimed at pages, not ceilings',
];

/**
 * Mounts S3 (the direction study) and S4 (start yours).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initEssay(parent) {
  const project = PROJECTS[0];
  const offs = [];

  const noteEls = NOTES.map(
    (note, index) =>
      createElement('li', { class: 'yf-essay__note' }, [
        createElement('span', { class: 'yf-essay__note-num' }, [`Note ${index + 1} · `]),
        createElement('span', {}, [note]),
      ])
  );

  const frameSources = [
    { src: project.image, alt: project.alt },
    ...project.thumbs.slice(0, 2).map((src, i) => ({ src, alt: project.thumbAlts[i] || project.alt })),
  ];

  const frameWraps = frameSources.map((item, index) => {
    const isArt = item.src.includes('/images/art/');
    const art = isArt ? ART_BY_IMAGE.get(item.src) : null;

    const figure =
      art
        ? createElement(
            'figure',
            { class: `yf-essay__frame yf-essay__frame--${index} yf-essay__frame--art yf-scheme__frame` },
            [
              createElement('div', { class: 'yf-essay__art-wall' }, [
                framedArt({ ...art, imageAlt: item.alt }, { className: 'yf-essay__art-frame' }),
              ]),
            ]
          )
        : createElement(
            'figure',
            { class: `yf-essay__frame yf-essay__frame--${index} yf-scheme__frame` },
            [localImg(item.src, item.alt, 'yf-essay__img', { loading: 'lazy' })]
          );

    return createElement('div', { class: 'yf-essay__item' }, [
      figure,
      createElement('p', { class: 'yf-essay__caption yf-eyebrow' }, [
        art ? art.title : (project.label || 'Concept setting · styling study'),
      ]),
    ]);
  });

  const pieceRows = project.pieces.map((piece) =>
    createElement('div', { class: 'yf-essay__piece' }, [
      createElement('span', { class: 'yf-essay__piece-name' }, [piece.name]),
      createElement('span', { class: 'yf-essay__piece-material' }, [piece.material]),
      PIECE_BY_NAME.get(piece.name)?.price != null
        ? createElement('span', { class: 'yf-essay__piece-price' }, [
            `${PIECE_BY_NAME.get(piece.name).priceNote || 'From'} ${formatNaira(PIECE_BY_NAME.get(piece.name).price)}`,
          ])
        : null,
      createElement(
        'a',
        { href: resolveRoute(piece.url), class: 'yf-ensemble__link' },
        ['See this offering']
      ),
    ])
  );

  const voiceEl = createElement('p', { class: 'yf-proof__quote yf-essay__voice' }, [project.quote]);

  const essaySection = createElement(
    'section',
    { class: 'yf-room yf-essay', id: 'essay', 'aria-label': `Design direction — ${project.title}` },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['Design direction · Plan, palette and pieces']),
        createElement('h2', { class: 'yf-ensemble__title' }, [project.title]),
        createElement('p', { class: 'yf-essay__brief' }, [project.brief]),
        createElement('ol', { class: 'yf-essay__notes' }, noteEls),
        createElement('div', { class: 'yf-essay__frames' }, frameWraps),
        createElement('p', { class: 'yf-eyebrow' }, ['Pieces in this direction · Materials and lead times']),
        createElement('div', { class: 'yf-essay__pieces' }, pieceRows),
        voiceEl,
        createElement('p', { class: 'yf-proof__attr yf-eyebrow' }, [
          `${project.client} · ${project.location}`,
        ]),
      ]),
    ]
  );
  parent.appendChild(essaySection);

  const startTitle = createElement('h2', { class: 'yf-enquire__title' }, [
    'Make this direction your own room.',
  ]);
  const startSection = createElement(
    'section',
    { class: 'yf-enquire yf-room', 'aria-label': 'Start your interior commission' },
    [
      createElement('div', { class: 'yf-enquire__inner container-shell' }, [
        startTitle,
        createElement('p', { class: 'yf-enquire__line' }, [
          'Bring your floor plan, dimensions and photographs. We compose the furniture, light, art and placement around how you live — with a clear quote before we build.',
        ]),
        createElement('div', { class: 'yf-enquire__actions' }, [
          createElement(
            'a',
            {
              href: resolveRoute('/collections/interior-design/'),
              class: 'yf-enquire__primary',
             
            },
            ['See Interior Design']
          ),
          createElement(
            'a',
            {
              href: resolveRoute('/contact/?intent=room&from=completed-projects'),
              class: 'yf-enquire__secondary',
            },
            ['Talk to us about your room']
          ),
        ]),
      ]),
    ]
  );
  parent.appendChild(startSection);

  withMotionGuard(
    () => {
      gsap.from([...noteEls, ...frameWraps], {
        y: 18,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: essaySection, start: 'top 88%', once: true },
      });
    },
    () => {}
  );

  return () => offs.forEach((off) => off());
}
