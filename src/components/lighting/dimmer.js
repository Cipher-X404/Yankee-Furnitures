/**
 * Yankee Furniture — Lighting S3: The Dimmer (06-lighting.md)
 * "Every room is two rooms." Scroll dims the room: daylight → lamplight →
 * candlelight. Three matched treatments of one room photo crossfade under a
 * constant headline (the documented CSS-filter fallback until three matched
 * exposures are shot). Desktop: pinned crossfade with time-stamps. Mobile:
 * stacked frames with captions — same story, no scroll-jacking.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';

const ROOM_IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=80';
const ROOM_ALT = 'The same room at three lights — daylight, lamplight, candlelight';

const EXPOSURES = [
  { time: '14:00', label: 'DAYLIGHT', filter: 'brightness(1.06) saturate(1.05)' },
  { time: '19:00', label: 'LAMPLIGHT', filter: 'brightness(0.78) saturate(1.1) sepia(0.32)' },
  { time: '22:00', label: 'CANDLELIGHT', filter: 'brightness(0.5) saturate(1.15) sepia(0.52)' },
];

/**
 * Mounts the dimmer section.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initDimmer(parent) {
  const layers = EXPOSURES.map((exposure, index) =>
    createElement(
      'div',
      { class: `yf-dimmer__layer${index === 0 ? ' is-first' : ''}` },
      [
        createElement('img', {
          src: ROOM_IMAGE,
          srcset: unsplashSrcset(ROOM_IMAGE),
          sizes: '100vw',
          alt: index === 0 ? ROOM_ALT : '',
          class: 'yf-dimmer__img',
          style: `filter: ${exposure.filter}`,
          loading: 'lazy',
          decoding: 'async',
        }),
        createElement('span', { class: 'yf-dimmer__stamp' }, [
          `${exposure.time} · ${exposure.label}`,
        ]),
      ]
    )
  );

  const constant = createElement('p', { class: 'yf-dimmer__constant' }, [
    'Every room is two rooms.',
  ]);

  const stage = createElement('div', { class: 'yf-dimmer__stage' }, [
    ...layers,
    createElement('div', { class: 'yf-dimmer__scrim', 'aria-hidden': 'true' }),
    constant,
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-dimmer', 'aria-label': 'The dimmer — one room, three lights' },
    [
      stage,
      createElement('div', { class: 'yf-dimmer__below container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE DIMMER · SCROLL = LIGHT SWITCH']),
        createElement('p', { class: 'yf-dimmer__copy' }, [
          'The shape of the fixture matters more than its watts. We sell the shape of light — ' +
          'the room it makes at four in the afternoon, and the room it makes at ten at night.',
        ]),
      ]),
    ]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: pinned crossfade
      mm.add('(min-width: 64rem)', () => {
        gsap.set(layers, { autoAlpha: (i) => (i === 0 ? 1 : 0) });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=180%',
            pin: stage,
            scrub: 1.2,
            anticipatePin: 1,
          },
        });

        for (let i = 1; i < layers.length; i += 1) {
          const at = (i - 0.5) / (layers.length - 0.5);
          tl.to(layers[i], { autoAlpha: 1, duration: 0.5, ease: 'none' }, at);
          tl.to(layers[i - 1], { autoAlpha: 0, duration: 0.5, ease: 'none' }, at);
        }

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      // Mobile: stacked frames (CSS layout), everything visible
      mm.add('(max-width: 63.99rem)', () => {
        gsap.set(layers, { autoAlpha: 1 });
      });

      // The constant line never moves — the room changes around the words
      gsap.from(constant, {
        autoAlpha: 0,
        duration: 1.2,
        ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 70%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
