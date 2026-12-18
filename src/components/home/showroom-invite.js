/**
 * Yankee Furniture — Home S5: Invitation (The Showroom)
 * Move the visitor from screen to showroom. One full-bleed image, dark scrim,
 * single line + single link. Motion: mask expansion scrubbed on scroll (§3.9)
 * — the showroom grows from a frame to full-bleed as you scroll into it.
 * The lamp cursor returns here (data-cursor-mode="spotlight").
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { resolveRoute } from '@utils/path-resolver.js';

const IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=80';
const IMAGE_ALT = 'Yankee Furniture showroom interior with warm lamplight and seating';

/**
 * Mounts the Showroom invitation room into the parent and wires the mask expansion.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initShowroomInvite(parent) {
  const frame = createElement('div', { class: 'yf-invite__frame' }, [
    createElement('img', {
      src: IMAGE,
      srcset: unsplashSrcset(IMAGE),
      sizes: '100vw',
      alt: IMAGE_ALT,
      class: 'yf-invite__img',
      loading: 'lazy',
      decoding: 'async',
    }),
    createElement('div', { class: 'yf-invite__scrim', 'aria-hidden': 'true' }),
  ]);

  const link = createElement(
    'a',
    {
      href: resolveRoute('/gallery/showroom/'),
      class: 'yf-invite__link',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.22',
    },
    ['Plan your visit →']
  );

  const content = createElement('div', { class: 'yf-invite__content' }, [
    createElement('p', { class: 'yf-eyebrow' }, ['THE SHOWROOM · OWERRI']),
    createElement('h2', { class: 'yf-invite__title' }, ['Come and sit in it.']),
    link,
  ]);

  const section = createElement(
    'section',
    {
      class: 'yf-invite',
      'data-cursor-mode': 'spotlight',
      'aria-label': 'Visit the showroom',
    },
    [frame, content]
  );

  parent.appendChild(section);

  const cleanupFns = [];

  withMotionGuard(
    () => {
      const imgEl = frame.querySelector('.yf-invite__img');

      gsap.set(frame, { clipPath: 'inset(10% 14%)' });
      gsap.set(imgEl, { scale: 1.12 });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            end: 'top 25%',
            scrub: 1.2,
          },
        })
        .to(frame, { clipPath: 'inset(0% 0%)', ease: 'none' }, 0)
        .to(imgEl, { scale: 1, ease: 'none' }, 0);

      cleanupFns.push(initMagneticTargets(section));
    },
    () => {
      // Reduced motion: full-bleed from the start (CSS default) — nothing to do.
    }
  );

  return () => {
    cleanupFns.forEach((fn) => fn());
  };
}
