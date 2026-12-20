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
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { COLLECTION_ROOMS, GALLERY_ROUTES } from '@data/rooms.js';
import { aboutSection } from './matter.js';

/**
 * Builds one plan row.
 * @param {{ coord: string, name: string, concept: string, href: string, preview?: string, isRoute?: boolean }} entry
 */
function planRow(entry) {
  const attrs = {
    class: `yfa-plan__row${entry.isRoute ? ' yfa-plan__row--route' : ''}`,
    href: resolveRoute(entry.href),
    'data-threshold-link': 'true',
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
        coord: `R.0${index + 1}`,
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
        createElement('p', { class: 'yf-eyebrow' }, ['05 · THE PLAN · THE HOUSE, ROOM BY ROOM']),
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
  const colophonStrip = ['DRAWN & BUILT IN OWERRI, NIGERIA', 'EST. 2016', 'REV. 2026', 'SHEET 01 / 01'].map(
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
              'data-threshold-link': 'true',
              'data-cursor-magnetic': 'true',
              'data-magnetic-strength': '0.3',
            },
            ['Visit the showroom →']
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
      gsap.set(rows, { autoAlpha: 0, y: 16 });
      gsap.from(planSection.querySelector('.yfa-plan__copy'), {
        autoAlpha: 0,
        y: 18,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: planSection,
          start: 'top 80%',
          toggleActions: 'play none none reset',
        },
      });
      gsap.to(rows, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.06,
        scrollTrigger: {
          trigger: planSection,
          start: 'top 74%',
          toggleActions: 'play none none reset',
        },
      });

      const inviteWords = splitWordsToMasks(inviteTitle);
      const colophonLine = colophonSection.querySelector('.yfa-colophon__line');
      gsap.set(inviteWords, { yPercent: 112 });
      gsap.set([...colophonStrip, colophonLine], { autoAlpha: 0, y: 16 });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: colophonSection,
            start: 'top 76%',
            toggleActions: 'play none none reset',
          },
        })
        .to(inviteWords, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0)
        .to(colophonLine, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
        .to(colophonStrip, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.5);
    },
    () => {}
  );

  return () => {};
}
