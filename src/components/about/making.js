/**
 * Yankee Furniture — About S1 · "Making" (the plate sequence)
 *
 * A held drawing plate: three operations stack over one another like sheets on
 * a drafting table while you read. The stage is sticky for the height of the
 * section and the sequence is driven entirely by scroll progress.
 *
 * Animations (ANIMATIONS.md):
 *   - §3.9 Image Mask Expansion + §3.1 Clip-Path Image Reveal — each sheet wipes open
 *   - §3.10 Grayscale-to-Color Reveal — each plate wakes into colour as it lands
 *   - §4.2 Masked Text Reveal — the operation captions
 *   - §4.5 Letter Spacing — the operation verbs settle from expanded tracking
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { aboutSection } from './matter.js';

const STEPS = [
  {
    code: '01',
    verb: 'SELECT',
    title: 'Choose by grain, not by grade.',
    copy:
      'Every board is picked in the yard by hand — read for figure, for seasoning, and for ' +
      'the way it will move once it lives in a warm room. The ledger starts before the first cut.',
    image:
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1600&q=80',
    alt: 'Kiln-dried hardwood and woven cane laid out for selection in the Yankee workshop',
  },
  {
    code: '02',
    verb: 'JOIN',
    title: 'Cut the joint, not the corner.',
    copy:
      'Mortise and tenon, dovetail and dowel — cut, fitted and tested by hand. Nothing is ' +
      'glued to hide a gap. The joint is built to outlive the glue that backs it up.',
    image:
      'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?auto=format&fit=crop&w=1600&q=80',
    alt: 'Solid oak table frame joined and fitted at the Yankee bench',
  },
  {
    code: '03',
    verb: 'FINISH',
    title: 'Let the material close the argument.',
    copy:
      'Oiled, waxed and brushed until the surface reads as one piece. Every brass detail is ' +
      'signed off by the same hand that made it, then stamped and released to the room.',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1600&q=80',
    alt: 'Matte steel and brass fittings finished and inspected against a pale wall',
  },
];

/**
 * Mounts the pinned plate sequence.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initMaking(parent) {
  const meta = aboutSection('making');

  const stepItems = STEPS.map((step) =>
    createElement('li', { class: 'yfa-making__step', 'data-step': step.code }, [
      createElement('span', { class: 'yfa-making__step-code' }, [step.code]),
      createElement('span', { class: 'yfa-making__step-verb' }, [step.verb]),
    ])
  );

  const rail = createElement('div', { class: 'yfa-making__rail' }, [
    createElement('p', { class: 'yf-eyebrow' }, ['01 · MAKING · THREE OPERATIONS']),
    createElement('ol', { class: 'yfa-making__steps' }, stepItems),
    createElement('span', { class: 'yfa-making__progress', 'aria-hidden': 'true' }, [
      createElement('span', { class: 'yfa-making__progress-fill' }),
    ]),
  ]);

  const plateEls = STEPS.map((step) =>
    createElement('figure', { class: 'yfa-making__plate', 'data-step': step.code }, [
      createElement('div', { class: 'yfa-making__frame' }, [
        createElement('img', {
          src: step.image,
          srcset: unsplashSrcset(step.image),
          sizes: '(min-width: 64rem) 56vw, 100vw',
          alt: step.alt,
          class: 'yfa-making__img',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]),
      createElement('figcaption', { class: 'yfa-making__caption' }, [
        createElement('h3', { class: 'yfa-making__title' }, [step.title]),
        createElement('p', { class: 'yfa-making__copy' }, [step.copy]),
      ]),
    ])
  );

  const stage = createElement('div', { class: 'yfa-making__stage' }, [
    rail,
    createElement('div', { class: 'yfa-making__plates' }, plateEls),
  ]);

  const section = createElement(
    'section',
    {
      id: meta.id,
      'data-about-section': meta.key,
      class: 'yfa-making',
      'aria-label': 'How it is made',
    },
    [createElement('div', { class: 'yfa-making__inner' }, [stage])]
  );
  parent.appendChild(section);

  withMotionGuard(
    () => {
      const fill = section.querySelector('.yfa-making__progress-fill');
      const plates = plateEls;
      const captions = plateEls.map((plate) => plate.querySelector('.yfa-making__caption'));
      const verbs = stepItems.map((item) => item.querySelector('.yfa-making__step-verb'));

      gsap.set(plates, { zIndex: (i) => i + 1 });
      gsap.set(plates, { filter: 'grayscale(1)' });
      gsap.set(plates.slice(1), { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(captions.slice(1), { autoAlpha: 0 });
      gsap.set(fill, { scaleY: 0, transformOrigin: 'top center' });
      gsap.set(verbs.slice(1), { opacity: 0.34 });

      gsap
        .timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: section.querySelector('.yfa-making__inner'),
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
          },
        })
        .to(fill, { scaleY: 1, duration: 3, ease: 'none' }, 0)
        .to(plates[0], { filter: 'grayscale(0)', duration: 0.6 }, 0)
        .to(verbs[0], { opacity: 1, duration: 0.3 }, 0)
        // 02 lands over 01
        .to(plates[1], { clipPath: 'inset(0 0 0% 0)', duration: 1 }, 1)
        .to(plates[1], { filter: 'grayscale(0)', duration: 0.9 }, 1.15)
        .to(captions[0], { autoAlpha: 0, duration: 0.4 }, 0.9)
        .to(verbs[0], { opacity: 0.34, duration: 0.3 }, 1)
        .to(verbs[1], { opacity: 1, duration: 0.3 }, 1)
        .to(captions[1], { autoAlpha: 1, duration: 0.5 }, 1.15)
        // 03 lands over 02
        .to(plates[2], { clipPath: 'inset(0 0 0% 0)', duration: 1 }, 2)
        .to(plates[2], { filter: 'grayscale(0)', duration: 0.9 }, 2.15)
        .to(captions[1], { autoAlpha: 0, duration: 0.4 }, 1.9)
        .to(verbs[1], { opacity: 0.34, duration: 0.3 }, 2)
        .to(verbs[2], { opacity: 1, duration: 0.3 }, 2)
        .to(captions[2], { autoAlpha: 1, duration: 0.5 }, 2.15);
    },
    () => section.classList.add('is-static')
  );

  return () => {};
}
