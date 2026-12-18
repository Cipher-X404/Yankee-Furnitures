/**
 * Yankee Furniture — Shared Next Room rows ("the plan continues")
 * Quiet editorial rows linking onward through the house. Whole row is a link;
 * hover lights the name and slides the arrow (fine-pointer only; never hover-only).
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';

/**
 * Mounts next-room navigation rows.
 * @param {HTMLElement} parent
 * @param {Array<{ index: string, name: string, href: string }>} rooms
 * @param {string} [label]
 * @returns {() => void} Cleanup callback
 */
export function mountNextRooms(parent, rooms, label = 'Continue through the house') {
  const rows = rooms.map((room) =>
    createElement('a', { href: resolveRoute(room.href), class: 'yf-next__row', 'data-threshold-link': 'true' }, [
      createElement('span', { class: 'yf-next__index' }, [`${room.index} · ${room.name}`]),
      createElement('span', { class: 'yf-next__arrow', 'aria-hidden': 'true' }, ['→']),
    ])
  );

  const section = createElement(
    'section',
    { class: 'yf-room yf-next', 'aria-label': label },
    [createElement('nav', { class: 'yf-next__list container-shell' }, rows)]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      gsap.set(rows, { autoAlpha: 0, y: 24 });
      gsap.to(rows, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: section, start: 'top 82%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
