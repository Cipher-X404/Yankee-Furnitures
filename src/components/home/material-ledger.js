/**
 * Yankee Furniture — Home S6: Materials & Buyer Assurances (Dark Room)
 * Builds commercial trust through real material provenance + clear delivery/custom terms.
 * Animations (ANIMATIONS.md):
 *   - Split Text Reveal (§4.1) on heading
 *   - Letter Spacing Animation (§4.5) on eyebrow
 *   - Clip-Path Image Reveal (§3.1) + Grayscale-to-Color Reveal (§3.10) on material plates
 *   - Masked Text Reveal (§4.2) on buyer assurances strip
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { splitWordsToMasks } from '@utils/text.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { HOME_ASSURANCES, HOME_MATERIALS } from '@data/home-store.js';

export function initMaterialLedger(parent) {
  const eyebrowEl = createElement('p', { class: 'yfh-eyebrow' }, [
    '05 / Materials & Delivery Standards',
  ]);
  const titleEl = createElement('h2', { class: 'yfh-materials__title' }, [
    'Built with honest materials. Delivered ready to live in.',
  ]);

  const plates = HOME_MATERIALS.map((mat, idx) =>
    createElement('article', { class: `yfh-mat-card yfh-mat-card--${idx + 1}` }, [
      createElement('div', { class: 'yfh-mat-card__media' }, [
        createElement('img', {
          src: mat.image,
          srcset: unsplashSrcset(mat.image),
          sizes: '(max-width: 767px) 100vw, 31vw',
          alt: mat.alt,
          class: 'yfh-mat-card__img',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]),
      createElement('div', { class: 'yfh-mat-card__meta' }, [
        createElement('span', { class: 'yfh-mat-card__index' }, [`${mat.index} · ${mat.origin}`]),
        createElement('h3', { class: 'yfh-mat-card__name' }, [mat.name]),
        createElement('p', { class: 'yfh-mat-card__note' }, [mat.note]),
      ]),
    ])
  );

  const platesGrid = createElement('div', { class: 'yfh-materials__grid' }, plates);

  const assuranceItems = HOME_ASSURANCES.map((item) =>
    createElement('div', { class: 'yfh-assurance' }, [
      createElement('span', { class: 'yfh-assurance__index' }, [item.index]),
      createElement('h3', { class: 'yfh-assurance__title' }, [item.title]),
      createElement('p', { class: 'yfh-assurance__detail' }, [item.detail]),
    ])
  );

  const assuranceGrid = createElement('div', { class: 'yfh-assurances' }, assuranceItems);

  const section = createElement(
    'section',
    {
      class: 'yf-room yfh-materials',
      'aria-label': 'Materials, craft, and delivery assurances',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfh-materials__head' }, [eyebrowEl, titleEl]),
        platesGrid,
        assuranceGrid,
      ]),
    ]
  );

  parent.appendChild(section);

  let clearColorTimers = () => {};

  withMotionGuard(
    () => {
      const words = splitWordsToMasks(titleEl);
      const mediaEls = plates.map((p) => p.querySelector('.yfh-mat-card__media'));
      const metaEls = plates.map((p) => p.querySelector('.yfh-mat-card__meta'));

      gsap.set(eyebrowEl, { opacity: 0, letterSpacing: '0.28em' });
      gsap.set(words, { yPercent: 112 });
      gsap.set(mediaEls, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(metaEls, { autoAlpha: 0, y: 18 });
      gsap.set(assuranceItems, { autoAlpha: 0, y: 20 });

      let colorTimers = [];
      clearColorTimers = () => {
        colorTimers.forEach((id) => window.clearTimeout(id));
        colorTimers = [];
      };
      const revealColors = () => {
        clearColorTimers();
        mediaEls.forEach((media, idx) => {
          colorTimers.push(window.setTimeout(() => media?.classList.add('is-color'), idx * 140));
        });
      };
      const resetColors = () => {
        clearColorTimers();
        mediaEls.forEach((media) => media?.classList.remove('is-color'));
      };

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            toggleActions: 'play none none reset',
            onEnter: revealColors,
            onEnterBack: revealColors,
            onLeaveBack: resetColors,
          },
        })
        .to(eyebrowEl, { opacity: 1, letterSpacing: '0.16em', duration: 0.7, ease: 'power3.out' }, 0)
        .to(words, { yPercent: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out' }, 0.06)
        .to(
          mediaEls,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, stagger: 0.12, ease: 'power3.out' },
          0.14
        )
        .to(metaEls, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, 0.34);

      gsap.to(assuranceItems, {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: assuranceGrid,
          start: 'top 92%',
          toggleActions: 'play none none reset',
        },
      });
    },
    () => {
      plates.forEach((p) => p.querySelector('.yfh-mat-card__media')?.classList.add('is-color'));
    }
  );

  return () => {
    clearColorTimers();
  };
}
