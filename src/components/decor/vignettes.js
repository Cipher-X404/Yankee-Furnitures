/**
 * Yankee Furniture — Decor S3: The Vignettes (07-decor.md)
 * The objects composing real rooms, with hotspot rings — shop-the-look that
 * hands off to the room pages (PIECE → PLACE). Hover a hotspot (fine-pointer):
  * a label card appears. Mobile: numbered dots + cards below.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { hasFinePointer } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { pieceById } from '@data/pieces.js';

const VIGNETTES = [
  {
    id: 'living-corner',
    line: 'A tray, a bowl, and the light does the rest.',
    note: 'The living corner, finished.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=80',
    alt: 'Living corner styled with a tray, bowl and lamp',
    room: { name: 'Living Room', url: '/collections/living-room/' },
    hotspots: [
      { pieceId: 'orbit-tray', x: 32, y: 62 },
      { pieceId: 'tide-bowl', x: 58, y: 70 },
    ],
  },
  {
    id: 'dining-sideboard',
    line: 'A mirror, a column, and somewhere for the candles.',
    note: 'The sideboard, composed.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1800&q=80',
    alt: 'Dining sideboard styled with mirror, sculpture and candle holders',
    room: { name: 'Dining', url: '/collections/dining/' },
    hotspots: [
      { pieceId: 'arc-mirror', x: 30, y: 34 },
      { pieceId: 'column-sculpture', x: 55, y: 52 },
      { pieceId: 'ember-candle-holder', x: 74, y: 58 },
    ],
  },
  {
    id: 'bedroom-shelf',
    line: 'Small suns and quiet glass.',
    note: 'The shelf that needed a secret.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80',
    alt: 'Bedroom shelf styled with votives, vase and frame',
    room: { name: 'Accent Chairs', url: '/collections/accent-chairs/' },
    hotspots: [
      { pieceId: 'halo-votive', x: 38, y: 55 },
      { pieceId: 'still-vase', x: 62, y: 45 },
    ],
  },
];

/**
 * Mounts the three hotspot vignettes.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initVignettes(parent) {
  const offs = [];

  const figures = VIGNETTES.map((vignette) => {
    const cards = vignette.hotspots.map((hotspot, index) => {
      const piece = pieceById(hotspot.pieceId);
      return createElement('div', {
        class: 'yf-hotspot__card',
        id: `hotspot-card-${vignette.id}-${index}`,
      }, [
        createElement('p', { class: 'yf-hotspot__card-name' }, [piece.name]),
        createElement(
          'a',
          { href: resolveRoute(vignette.room.url), class: 'yf-hotspot__card-link' },
          [`In the ${vignette.room.name} →`]
        ),
        createElement(
          'a',
          {
            href: resolveRoute(
              buildEnquiryHref({ intent: 'piece', about: piece.name, from: 'decor' })
            ),
            class: 'yf-hotspot__card-link',
          },
          [`Enquire →`]
        ),
      ]);
    });

    const dots = vignette.hotspots.map((hotspot, index) => {
      const piece = pieceById(hotspot.pieceId);
      const dot = createElement(
        'button',
        {
          type: 'button',
          class: 'yf-hotspot__dot',
          style: `left: ${hotspot.x}%; top: ${hotspot.y}%`,
          'aria-label': `${piece.name} — details`,
          'aria-controls': `hotspot-card-${vignette.id}-${index}`,
          'aria-expanded': 'false',
        },
        [String(index + 1)]
      );

      const toggle = (force) => {
        const on = force ?? !dot.classList.contains('is-open');
        dot.classList.toggle('is-open', on);
        dot.setAttribute('aria-expanded', String(on));
        cards[index].classList.toggle('is-open', on);
      };

      dot.addEventListener('click', () => toggle());
      if (hasFinePointer()) {
        offs.push(on(dot, 'mouseenter', () => toggle(true)));
        offs.push(on(dot, 'mouseleave', () => toggle(false)));
      }
      return dot;
    });

    const media = createElement('div', { class: 'yf-hotspot__media' }, [
      createElement('img', {
        src: vignette.image,
        srcset: unsplashSrcset(vignette.image),
        sizes: '100vw',
        alt: vignette.alt,
        class: 'yf-hotspot__img',
        loading: 'lazy',
        decoding: 'async',
      }),
      ...dots,
    ]);

    return createElement('figure', { class: 'yf-hotspot' }, [
      media,
      createElement('figcaption', { class: 'yf-hotspot__caption' }, [
        createElement('p', { class: 'yf-hotspot__line' }, [vignette.line]),
        createElement('p', { class: 'yf-hotspot__note yf-eyebrow' }, [vignette.note]),
        createElement(
          'a',
          { href: resolveRoute(vignette.room.url), class: 'yf-ensemble__link' },
          [`See the ${vignette.room.name} →`]
        ),
        createElement('div', { class: 'yf-hotspot__cards' }, cards),
      ]),
    ]);
  });

  const section = createElement(
    'section',
    { class: 'yf-room yf-vignettes', 'aria-label': 'The vignettes — objects in rooms' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE VIGNETTES · OBJECTS COMPOSING ROOMS']),
        createElement('div', { class: 'yf-vignettes__list' }, figures),
      ]),
    ]
  );
  parent.appendChild(section);

  withMotionGuard(
    () => {
      figures.forEach((figure) => {
        const media = figure.querySelector('.yf-hotspot__media');
        gsap.set(media, { clipPath: 'inset(0 0 100% 0)' });
        gsap.to(media, {
          clipPath: 'inset(0 0 0% 0)',
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: figure, start: 'top 78%', once: true },
        });
      });
    },
    () => {}
  );

  return () => offs.forEach((off) => off());
}
