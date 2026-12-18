/**
 * Yankee Furniture — Home S3: Choice (The Two Doors)
 * The IA spine. Every visitor leaves through one of two doors: PIECE or PLACE.
 * Motion: clip-path reveal; on fine-pointer hover the other door dims — the lamp chooses.
 * Whole panel is one link; keyboard + tap equivalents; nothing is hover-only.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';

const DOORS = [
  {
    id: 'piece',
    label: 'DOOR 01 · PIECE',
    title: 'The Object.',
    copy: 'Furniture with presence. Sofas, tables, chairs, light — made to be lived with.',
    linkLabel: 'Enter the collections',
    href: '/collections/',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'Curated living-room furniture vignette with sofa and coffee table',
  },
  {
    id: 'place',
    label: 'DOOR 02 · PLACE',
    title: 'The Room.',
    copy: 'Interiors with warmth. Whole rooms, designed around the rhythm of how you live.',
    linkLabel: 'Discover interior design',
    href: '/collections/interior-design/',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'Warm architectural interior designed as a complete room',
  },
];

/**
 * Mounts the Two Doors room into the parent and wires reveal + hover behaviour.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initTwoDoors(parent) {
  const doorEls = DOORS.map((door) => {
    const media = createElement('div', { class: 'yf-door__media' }, [
      createElement('img', {
        src: door.image,
        srcset: unsplashSrcset(door.image),
        sizes: '100vw',
        alt: door.imageAlt,
        class: 'yf-door__img',
        loading: 'lazy',
        decoding: 'async',
      }),
      createElement('div', { class: 'yf-door__scrim', 'aria-hidden': 'true' }),
    ]);

    const body = createElement('div', { class: 'yf-door__body' }, [
      createElement('p', { class: 'yf-eyebrow yf-door__label' }, [door.label]),
      createElement('h2', { class: 'yf-door__title' }, [door.title]),
      createElement('p', { class: 'yf-door__copy' }, [door.copy]),
      createElement(
        'span',
        {
          class: 'yf-door__link',
          'data-cursor-magnetic': 'true',
          'data-magnetic-strength': '0.22',
        },
        [door.linkLabel, ' →']
      ),
    ]);

    return createElement(
      'a',
      {
        href: resolveRoute(door.href),
        class: `yf-door yf-door--${door.id}`,
        'aria-label': `${door.title} — ${door.copy}`,
      },
      [media, body]
    );
  });

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-doors',
      id: 'two-doors',
      'aria-label': 'Choose a door: Piece or Place',
    },
    [
      createElement('div', { class: 'yf-doors__grid' }, doorEls),
      createElement('p', { class: 'yf-doors__note' }, [
        'Not sure which door? ',
        createElement(
          'a',
          {
            href: resolveRoute(
              buildEnquiryHref({ intent: 'else', from: 'home-two-doors' })
            ),
            class: 'yf-doors__note-link',
          },
          ['Leave a note at the desk →']
        ),
      ]),
    ]
  );

  parent.appendChild(section);

  const cleanupFns = [];

  // Remember which door the visitor chose (feeds the Other Door flip on Collections S5)
  doorEls.forEach((el, index) => {
    el.addEventListener('click', () => {
      try {
        sessionStorage.setItem('yf-door-choice', DOORS[index].id);
      } catch {
        /* storage unavailable — flip simply won't trigger */
      }
    });
  });

  withMotionGuard(
    () => {
      gsap.set(doorEls, { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(
        doorEls.map((el) => el.querySelector('.yf-door__img')),
        { scale: 1.08 }
      );

      gsap
        .timeline({
          scrollTrigger: { trigger: section, start: 'top 70%', once: true },
        })
        .to(doorEls, {
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.15,
        })
        .to(
          doorEls.map((el) => el.querySelector('.yf-door__img')),
          { scale: 1, duration: 1.1, ease: 'power3.out', stagger: 0.15 },
          '<'
        );

      cleanupFns.push(initMagneticTargets(section));
    },
    () => {
      // Reduced motion: doors are visible by default — nothing to do.
    }
  );

  return () => {
    cleanupFns.forEach((fn) => fn());
  };
}
