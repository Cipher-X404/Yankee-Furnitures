/**
 * Yankee Furniture — Collections closing bands (02-collections.md S4–S5)
 * S4 Workshop: quiet off-white craft note → About.
 * S5 The Other Door: one PLACE reminder line; flips copy if the visitor
 * arrived from the PLACE side (cheap intelligence — recommended in the plan).
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';

function arrivedFromPlace() {
  try {
    if (sessionStorage.getItem('yf-door-choice') === 'place') return true;
  } catch {
    /* ignore */
  }
  return typeof document !== 'undefined' && document.referrer.includes('interior-design');
}

/**
 * Mounts the workshop note + other-door bands.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function mountClosingBands(parent) {
  /* ---- S4 — Workshop ---- */
  const noteTitle = createElement('h2', { class: 'yf-workshop__title' }, [
    'Every room starts in the workshop.',
  ]);

  const workshop = createElement(
    'section',
    { class: 'yf-room yf-room--light yf-workshop', 'aria-label': 'The workshop' },
    [
      createElement('div', { class: 'yf-workshop__inner container-shell' }, [
        noteTitle,
        createElement('p', { class: 'yf-workshop__copy' }, [
          'Our workshop in Owerri is where every piece begins — timber chosen board by board, brass brushed by hand, upholstery cut by eye. Heirloom-grade craft, made to be repaired, not replaced.',
        ]),
        createElement(
          'a',
          { href: resolveRoute('/about/'), class: 'yf-workshop__link' },
          ['Meet the makers →']
        ),
      ]),
    ]
  );

  /* ---- S5 — The Other Door ---- */
  const flip = arrivedFromPlace();
  const otherDoor = createElement(
    'section',
    { class: 'yf-room yf-other-door', 'aria-label': 'The other door' },
    [
      createElement('div', { class: 'yf-other-door__inner container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, [flip ? 'DOOR 01 · PIECE' : 'DOOR 02 · PLACE']),
        createElement('h2', { class: 'yf-other-door__title' }, [
          flip ? 'Rather buy the pieces first?' : 'Rather design the whole house?',
        ]),
        createElement(
          'a',
          {
            href: resolveRoute(flip ? '/collections/#the-plan' : '/collections/interior-design/'),
            class: 'yf-other-door__link',
            'data-cursor-magnetic': 'true',
          },
          [flip ? 'Walk the plan →' : 'Commission the room →']
        ),
      ]),
    ]
  );

  parent.appendChild(workshop);
  parent.appendChild(otherDoor);

  withMotionGuard(
    () => {
      const noteWords = splitWordsToMasks(noteTitle);
      gsap.set(noteWords, { yPercent: 110 });
      gsap.to(noteWords, {
        yPercent: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: workshop, start: 'top 78%', once: true },
      });

      gsap.from(otherDoor.querySelector('.yf-other-door__inner'), {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: otherDoor, start: 'top 82%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
