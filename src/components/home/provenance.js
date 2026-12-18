/**
 * Yankee Furniture — Home S4: Proof (Provenance strip)
 * Trust through lineage, not testimonials. Three bands, told slowly.
 * Motion: grayscale-to-color on enter (the piece "comes alive" as you reach it).
 * Product copy comes from @data/collections.js — never hardcoded here.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { PROVENANCE_PIECES } from '@data/collections.js';

function createBand(piece) {
  const provenanceLine = `MAKER: ${piece.provenance.maker} · MATERIAL: ${piece.provenance.material} · YEAR: ${piece.provenance.year}`;

  return createElement('article', { class: 'yf-provenance__band' }, [
    createElement('div', { class: 'yf-provenance__media' }, [
      createElement('img', {
        src: piece.image,
        srcset: unsplashSrcset(piece.image),
        sizes: '100vw',
        alt: piece.imageAlt,
        class: 'yf-provenance__img',
        loading: 'lazy',
        decoding: 'async',
      }),
    ]),
    createElement('div', { class: 'yf-provenance__text' }, [
      createElement('h3', { class: 'yf-provenance__name' }, [piece.name]),
      createElement('p', { class: 'yf-eyebrow yf-provenance__line' }, [provenanceLine]),
      createElement('p', { class: 'yf-provenance__story' }, [piece.story]),
    ]),
  ]);
}

/**
 * Mounts the Provenance room into the parent and wires the grayscale-to-color reveal.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initProvenance(parent) {
  const bands = PROVENANCE_PIECES.map(createBand);

  const section = createElement(
    'section',
    { class: 'yf-room yf-room--light yf-provenance', 'aria-label': 'Provenance' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['PROVENANCE · MADE BY HAND IN OWERRI']),
        createElement('div', { class: 'yf-provenance__list' }, bands),
      ]),
    ]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      const mediaEls = bands.map((band) => band.querySelector('.yf-provenance__media'));
      const textEls = bands.map((band) => band.querySelector('.yf-provenance__text'));

      gsap.set(textEls, { autoAlpha: 0, y: 24 });

      gsap
        .timeline({
          scrollTrigger: { trigger: section, start: 'top 68%', once: true },
        })
        .to(
          textEls,
          { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.2 },
          0
        )
        .add(() => {
          // Grayscale-to-color: the piece "comes alive" band by band
          mediaEls.forEach((media, index) => {
            window.setTimeout(() => {
              media.classList.add('is-alive');
            }, index * 200);
          });
        }, 0.1);
    },
    () => {
      // Reduced motion: colour immediately
      bands.forEach((band) => {
        band.querySelector('.yf-provenance__media')?.classList.add('is-alive');
      });
    }
  );

  return () => {};
}
