/**
 * Yankee Furniture — Collections S6: Dusk Lamplight Stage (New Reading)
 * Full-bleed architectural room at dusk with a pointer-following warm copper
 * lamplight pool driven by gsap.quickTo() on fine-pointer devices.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { hasFinePointer } from '@utils/device.js';
import { gsap } from '@animations/gsap-config.js';

const DUSK_IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=85';

/**
 * Mounts Section 6 (Dusk Lamplight Stage).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountAtmosphereStage(parent) {
  const cleanups = [];

  const imgEl = createElement('img', {
    src: DUSK_IMAGE,
    srcset: unsplashSrcset(DUSK_IMAGE),
    sizes: '100vw',
    alt: 'Yankee Furniture architectural showroom lit at dusk by warm 2700K lamplight',
    class: 'yfc-atmosphere__img',
    loading: 'lazy',
    decoding: 'async',
  });

  const lampEl = createElement('div', { class: 'yfc-atmosphere__lamp', 'aria-hidden': 'true' });

  const insetEl = createElement('div', { class: 'yfc-atmosphere__inset' }, [
    createElement('h2', { class: 'yfc-atmosphere__title' }, [
      'Light changes a room twice — by daylight, and at 2700K.',
    ]),
    createElement('p', { class: 'yfc-atmosphere__copy' }, [
      'Every pendant, chandelier, and floor lamp in the Light Rooms is brushed and wired to cast warm pools rather than flat overhead glare.',
    ]),
    createElement('div', { class: 'yfc-atmosphere__links' }, [
      createElement(
        'a',
        {
          href: resolveRoute('/collections/lighting/'),
          class: 'yfc-btn yfc-btn--primary',
          'data-threshold-link': 'true',
        },
        ['Enter Lighting']
      ),
      createElement(
        'a',
        {
          href: resolveRoute('/gallery/showroom/'),
          class: 'yfc-btn yfc-btn--ghost',
        },
        ['Visit Owerri Showroom']
      ),
    ]),
  ]);

  const section = createElement(
    'section',
    {
      class: 'yfc-atmosphere',
      'aria-label': 'Dusk lighting atmosphere study',
    },
    [imgEl, lampEl, createElement('div', { class: 'yfc-atmosphere__scrim', 'aria-hidden': 'true' }), insetEl]
  );

  parent.appendChild(section);

  const mm = gsap.matchMedia();
  mm.add(
    {
      reduceMotion: '(prefers-reduced-motion: reduce)',
      allowMotion: '(prefers-reduced-motion: no-preference)',
    },
    (context) => {
      if (context.conditions.reduceMotion) return;

      gsap.from(insetEl, {
        autoAlpha: 0,
        y: 26,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          once: true,
        },
      });

      if (hasFinePointer()) {
        const xTo = gsap.quickTo(lampEl, 'x', { duration: 0.45, ease: 'power3.out' });
        const yTo = gsap.quickTo(lampEl, 'y', { duration: 0.45, ease: 'power3.out' });

        cleanups.push(
          on(section, 'pointerenter', () => {
            lampEl.classList.add('is-active');
          }),
          on(section, 'pointerleave', () => {
            lampEl.classList.remove('is-active');
          }),
          on(section, 'pointermove', (e) => {
            const rect = section.getBoundingClientRect();
            xTo(e.clientX - rect.left);
            yTo(e.clientY - rect.top);
          })
        );
      }
    }
  );

  cleanups.push(() => mm.revert());
  return () => cleanups.forEach((fn) => fn());
}
