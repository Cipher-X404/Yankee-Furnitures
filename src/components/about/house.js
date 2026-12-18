/**
 * Yankee Furniture — About S5–S6 (09-about.md)
 * S5 The House: the site's architecture made explicit — the visitor has walked
 * rooms; now name the house. Doubles as elegant navigation.
 * S6 Visit: the one page with two warm doors — the workshop invites you in.
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { COLLECTION_ROOMS, GALLERY_ROUTES } from '@data/rooms.js';

/**
 * Mounts S5 (the house recap) and S6 (visit band).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initHouse(parent) {
  /* ---------- S5 — the house ---------- */
  const roomLinks = COLLECTION_ROOMS.map((room) =>
    createElement(
      'a',
      {
        href: resolveRoute(room.url),
        class: 'yf-house__room',
        'data-threshold-link': 'true',
      },
      [room.name.toUpperCase()]
    )
  );

  const routeLines = [
    createElement(
      'a',
      { href: resolveRoute(GALLERY_ROUTES[0].url), class: 'yf-house__route', 'data-threshold-link': 'true' },
      ['THE VISIT → SHOWROOM']
    ),
    createElement(
      'a',
      { href: resolveRoute(GALLERY_ROUTES[1].url), class: 'yf-house__route', 'data-threshold-link': 'true' },
      ['THE WORK → COMPLETED PROJECTS']
    ),
  ];

  const houseSection = createElement(
    'section',
    { class: 'yf-room yf-house', 'aria-label': 'The house — how it works' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE HOUSE · HOW IT WORKS']),
        createElement('p', { class: 'yf-house__copy' }, [
          'This site is a house. Every collection is a room, every piece has a provenance, ' +
          'and every route ends at the front desk. Walk it in any order.',
        ]),
        createElement('nav', { class: 'yf-house__rooms', 'aria-label': 'The rooms' }, roomLinks),
        createElement('div', { class: 'yf-house__routes' }, routeLines),
      ]),
    ]
  );
  parent.appendChild(houseSection);

  /* ---------- S6 — visit ---------- */
  const visitTitle = createElement('h2', { class: 'yf-enquire__title' }, ['See where it’s made.']);
  const visitSection = createElement(
    'section',
    { class: 'yf-enquire yf-room yf-room--light', 'aria-label': 'Visit' },
    [
      createElement('div', { class: 'yf-enquire__inner container-shell' }, [
        visitTitle,
        createElement('p', { class: 'yf-enquire__line' }, [
          'The workshop and the showroom in Owerri — come see the hands at work, then sit ' +
          'in the finished rooms.',
        ]),
        createElement('div', { class: 'yf-enquire__actions' }, [
          createElement(
            'a',
            {
              href: resolveRoute('/gallery/showroom/'),
              class: 'yf-enquire__primary',
              'data-threshold-link': 'true',
            },
            ['Visit the showroom →']
          ),
          createElement(
            'a',
            {
              href: resolveRoute('/contact/?intent=else&from=about'),
              class: 'yf-enquire__secondary',
            },
            ['Or write to us']
          ),
        ]),
      ]),
    ]
  );
  parent.appendChild(visitSection);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      gsap.from(houseSection.querySelector('.container-shell'), {
        autoAlpha: 0,
        y: 22,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: houseSection, start: 'top 80%', once: true },
      });

      const words = splitWordsToMasks(visitTitle);
      gsap.set(words, { yPercent: 110 });
      gsap.to(words, {
        yPercent: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: visitSection, start: 'top 78%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
