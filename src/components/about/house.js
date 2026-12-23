/**
 * Yankee Furniture — About S5–S6 · The Plan, The Colophon
 *
 * S5 The Plan — the site's architecture made explicit: every collection is a
 * room, listed as a floor plan. Hovering a room previews its photograph in the
 * cursor; hovering a route raises the text cursor.
 * S6 The Colophon — the drawing's issue strip, and the one warm door: visit.
 *
 * Animations (ANIMATIONS.md):
 *   - §1  Image Preview Cursor ([data-cursor-preview]) + Text Cursor ([data-cursor-text])
 *   - §1  Magnetic Cursor on the primary invitation
 *   - §4.2 Masked Text Reveal — the invitation headline
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { COLLECTION_ROOMS, GALLERY_ROUTES } from '@data/rooms.js';
import { aboutSection } from './matter.js';

/**
 * Builds one plan row.
 * @param {{ coord: string, name: string, concept: string, href: string, preview?: string, isRoute?: boolean }} entry
 */
function planRow(entry) {
  const attrs = {
    class: entry.isRoute ? 'yfa-plan__route yfa-plan__route--route' : 'yfa-plan__row',
    href: resolveRoute(entry.href),
   
  };
  if (entry.preview) {
    attrs['data-cursor-preview'] = entry.preview;
  } else {
    attrs['data-cursor-text'] = 'OPEN';
  }

  return createElement('a', attrs, [
    createElement('span', { class: 'yfa-plan__coord' }, [entry.coord]),
    createElement('span', { class: 'yfa-plan__name' }, [entry.name]),
    createElement('span', { class: 'yfa-plan__concept' }, [entry.concept]),
    createElement('span', { class: 'yfa-plan__arrow', 'aria-hidden': 'true' }, ['↗']),
  ]);
}

/**
 * Mounts S5 (the plan) and S6 (the colophon / visit).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initHouse(parent) {
  /* ---------- S5 — the plan ---------- */
  const rows = [
    ...COLLECTION_ROOMS.map((room) =>
      planRow({
        coord: room.index,
        name: room.roomName,
        concept: room.tileLine,
        href: room.url,
        preview: room.image,
      })
    ),
    ...GALLERY_ROUTES.map((route, index) =>
      planRow({
        coord: index === 0 ? 'Showroom' : 'Schemes',
        name: route.roomName,
        concept: route.name,
        href: route.url,
        isRoute: true,
      })
    ),
  ];

  const planMeta = aboutSection('plan');
  const planSection = createElement(
    'section',
    {
      id: planMeta.id,
      'data-about-section': planMeta.key,
      class: 'yf-room yfa-plan',
      'aria-label': 'The plan — the house, room by room',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['The plan · Rooms and routes']),
        createElement('p', { class: 'yfa-plan__copy' }, [
          'This site is a house. Every collection is a room, every piece has a provenance, and ' +
            'every route ends at the front desk. Walk it in any order.',
        ]),
        createElement('nav', { class: 'yfa-plan__list', 'aria-label': 'Rooms and routes' }, rows),
      ]),
    ]
  );
  parent.appendChild(planSection);

  /* ---------- S6 — the colophon / visit ---------- */
  const inviteTitle = createElement('h2', { class: 'yfa-colophon__title' }, [
    'See where it’s made.',
  ]);
  const colophonMeta = aboutSection('colophon');
  const colophonStrip = ['DRAWN & BUILT IN OWERRI, NIGERIA', 'FURNITURE & LIGHTING', 'ORIGINAL PAINTINGS', 'INTERIOR DESIGN'].map(
    (line) => createElement('span', { class: 'yfa-colophon__strip-item' }, [line])
  );

  const colophonSection = createElement(
    'section',
    {
      id: colophonMeta.id,
      'data-about-section': colophonMeta.key,
      class: 'yf-room yf-room--light yfa-colophon',
      'aria-label': 'Visit and colophon',
    },
    [
      createElement('div', { class: 'container-shell yfa-colophon__inner' }, [
        inviteTitle,
        createElement('p', { class: 'yfa-colophon__line' }, [
          'The workshop and the showroom in Owerri — come see the hands at work, then sit in ' +
            'the finished rooms.',
        ]),
        createElement('div', { class: 'yfa-colophon__actions' }, [
          createElement(
            'a',
            {
              href: resolveRoute('/gallery/showroom/'),
              class: 'yfa-colophon__primary',
             
              'data-cursor-magnetic': 'true',
              'data-magnetic-strength': '0.3',
            },
            ['Visit the showroom']
          ),
          createElement(
            'a',
            {
              href: resolveRoute('/contact/?intent=else&from=about'),
              class: 'yfa-colophon__secondary',
            },
            ['Or write to us']
          ),
        ]),
        createElement('div', { class: 'yfa-colophon__strip' }, colophonStrip),
      ]),
    ]
  );
  parent.appendChild(colophonSection);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      gsap.from(rows, {
        y: 14,
        duration: 0.5,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: { trigger: planSection, start: 'top 90%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
