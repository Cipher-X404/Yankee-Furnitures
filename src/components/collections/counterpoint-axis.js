/**
 * Yankee Furniture — Collections S4: Counterpoint (Gathering & Solitude)
 * Holds two contrasting solutions on one horizontal axis:
 * The Gathering Table (built for twelve) vs The Reader Lounge Chair (built for one).
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { gsap } from '@animations/gsap-config.js';

const LEFT_WORK = {
  room: 'Dining',
  title: 'The Gathering Table',
  spec: '240 cm → 360 cm · Seats 6 to 12 · Solid Oiled Oak',
  note: 'Concealed leaves extend the table in seconds without changing the balance of the room.',
  href: '/collections/dining/',
  image:
    'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?auto=format&fit=crop&w=1300&q=85',
  alt: 'Round and extended solid oak dining room with tailored upholstered chairs',
};

const RIGHT_WORK = {
  room: 'Accent Chairs',
  title: 'The Reader',
  spec: 'W 72 × D 76 × H 79 cm · Seats 1 · Tailored Bouclé & Walnut',
  note: 'Pitched low for lamplight and long chapters — a quiet counterpoint to communal rooms.',
  href: '/collections/accent-chairs/',
  image:
    'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1200&q=85',
  alt: 'The Reader lounge chair photographed in crisp side light',
};

function createAxisCard(work, extraClass) {
  return createElement('article', { class: `yfc-counter__card ${extraClass}` }, [
    createElement(
      'a',
      {
        href: resolveRoute(work.href),
        class: 'yfc-counter__frame',
        'data-threshold-link': 'true',
        'data-cursor-text': 'VIEW',
      },
      [
        createElement('img', {
          src: work.image,
          srcset: unsplashSrcset(work.image),
          sizes: '(max-width: 767px) 92vw, 42vw',
          alt: work.alt,
          class: 'yfc-counter__img',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]
    ),
    createElement('div', { class: 'yfc-counter__meta' }, [
      createElement('div', { class: 'yfc-counter__top' }, [
        createElement('h3', { class: 'yfc-counter__name' }, [work.title]),
        createElement('span', { class: 'yfc-counter__spec' }, [work.spec]),
      ]),
      createElement('p', { class: 'yfc-counter__note' }, [work.note]),
      createElement(
        'a',
        {
          href: resolveRoute(work.href),
          class: 'yfc-inline-link',
          'data-threshold-link': 'true',
        },
        [`Open ${work.room} →`]
      ),
    ]),
  ]);
}

/**
 * Mounts Section 4 (Counterpoint).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountCounterpointAxis(parent) {
  const leftCard = createAxisCard(LEFT_WORK, 'yfc-counter__card--left');
  const rightCard = createAxisCard(RIGHT_WORK, 'yfc-counter__card--right');

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-room--light yfc-counter',
      'aria-label': 'Scale counterpoint between dining and solo seating',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfc-counter__head' }, [
          createElement('h2', { class: 'yfc-section-title yfc-section-title--dark' }, [
            'One house holds twelve guests and one quiet hour.',
          ]),
        ]),
        createElement('div', { class: 'yfc-counter__axis' }, [leftCard, rightCard]),
      ]),
    ]
  );

  parent.appendChild(section);

  const mm = gsap.matchMedia();
  mm.add(
    {
      isDesktop: '(min-width: 768px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      if (reduceMotion || !isDesktop) return;

      gsap.fromTo(
        leftCard,
        { y: 24 },
        {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        rightCard,
        { y: -24 },
        {
          y: 24,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );
    }
  );

  return () => mm.revert();
}
