/**
 * Yankee Furniture — Living Room S3: The Ensemble (03-living-room.md)
 * Desktop: vertical scroll translates to a horizontal strip of supporting pieces
 * (the room is never one piece). Progress hairline fills as you walk the strip.
 * Mobile: vertical stack — the horizontal moment is desktop-only.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { piecesByRoom } from '@data/pieces.js';

/**
 * Mounts the ensemble horizontal strip / stack.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initEnsemble(parent) {
  const ensemble = piecesByRoom('living-room').filter((piece) => piece.id !== 'owerri-sofa');

  const panels = ensemble.map((piece) => {
    const provenanceLine = `MAKER: ${piece.provenance.maker} · MATERIAL: ${piece.provenance.material} · YEAR: ${piece.provenance.year}`;
    return createElement('article', { class: 'yf-ensemble__panel' }, [
      createElement('div', { class: 'yf-ensemble__media' }, [
        createElement('img', {
          src: piece.image,
          srcset: unsplashSrcset(piece.image),
          sizes: '100vw',
          alt: piece.imageAlt,
          class: 'yf-ensemble__img',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]),
      createElement('div', { class: 'yf-ensemble__text' }, [
        createElement('h3', { class: 'yf-ensemble__name' }, [piece.name]),
        createElement('p', { class: 'yf-ensemble__prov yf-eyebrow' }, [provenanceLine]),
        createElement('p', { class: 'yf-ensemble__story' }, [piece.story]),
        createElement(
          'a',
          {
            href: resolveRoute(
              buildEnquiryHref({ intent: 'piece', about: piece.name, from: 'living-room' })
            ),
            class: 'yf-ensemble__link',
          },
          ['Enquire →']
        ),
      ]),
    ]);
  });

  const progress = createElement('span', {
    class: 'yf-ensemble__progress',
    'aria-hidden': 'true',
  });

  const track = createElement('div', { class: 'yf-ensemble__track' }, panels);

  const section = createElement(
    'section',
    { class: 'yf-room yf-ensemble', 'aria-label': 'The ensemble' },
    [
      createElement('div', { class: 'yf-ensemble__head container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE ENSEMBLE · SUPPORTING PIECES']),
        createElement('h2', { class: 'yf-ensemble__title' }, ['A room is never one piece.']),
      ]),
      createElement('div', { class: 'yf-ensemble__viewport' }, [track]),
      createElement('div', { class: 'yf-ensemble__rail container-shell' }, [progress]),
    ]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: horizontal walk
      mm.add('(min-width: 64rem)', () => {
        const getDistance = () => Math.max(0, track.scrollWidth - track.parentElement.clientWidth);

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${getDistance() + window.innerHeight * 0.6}`,
            pin: true,
            scrub: 1.1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              progress.style.transform = `scaleX(${self.progress})`;
            },
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(track, { clearProps: 'x' });
          progress.style.transform = 'scaleX(0)';
        };
      });

      // Panels: grayscale→color as they enter (both layouts)
      panels.forEach((panel) => {
        const media = panel.querySelector('.yf-ensemble__media');
        const text = panel.querySelector('.yf-ensemble__text');
        gsap.set(text, { autoAlpha: 0, y: 20 });
        media.classList.add('is-pending');
        gsap
          .timeline({ scrollTrigger: { trigger: panel, start: 'top 80%', once: true } })
          .add(() => media.classList.add('is-alive'))
          .to(text, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.15);
      });
    },
    () => {
      panels.forEach((panel) => {
        panel.querySelector('.yf-ensemble__media')?.classList.add('is-alive');
      });
    }
  );

  return () => {};
}
