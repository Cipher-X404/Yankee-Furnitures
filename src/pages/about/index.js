/**
 * Yankee Furniture — About page entry (09 — "The Workshop")
 * Journey: Threshold → The Belief (walls in daylight) → The Hands (makers speak)
 * → The Ledger (stamped facts) → The House (the map of the thing) → Visit →
 * Front Door footer. The page that tells the truth shouldn't show off.
 */

import { initPage } from '@scripts/main.js';
import { unsplashSrcset } from '@utils/image.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { initBelief } from '@components/about/belief.js';
import { initHouse } from '@components/about/house.js';
import { createElement, qs } from '@utils/dom.js';

initPage({
  pageId: 'about',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1 — threshold + workshop photo (grayscale→color on enter)
      const photo = createElement('div', { class: 'yf-about__photo' }, [
        createElement('img', {
          src:
            'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1800&q=80',
          srcset: unsplashSrcset('https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1800&q=80'),
          sizes: '100vw',
          alt: 'Hands at work at a bench in the Yankee workshop in Owerri',
          class: 'yf-about__photo-img',
          decoding: 'async',
        }),
      ]);

      mountThreshold(mainEl, {
        eyebrow: '04 · ABOUT · THE WORKSHOP',
        headline: 'The hands behind the house.',
        body:
          'Yankee Furnitures & Design Ltd began in Owerri with a simple conviction: a room is ' +
          'not furnished, it is composed — by hands that know the material, for lives that will ' +
          'use it every day.',
        extra: photo,
        label: 'The Workshop',
      });

      withMotionGuard(
        () => {
          gsap.set(photo, { clipPath: 'inset(0 0 100% 0)' });
          gsap
            .timeline({ scrollTrigger: { trigger: photo, start: 'top 85%', once: true } })
            .to(photo, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out' })
            .add(() => photo.classList.add('is-alive'), 0.4);
        },
        () => photo.classList.add('is-alive')
      );

      // S2–S4 — belief walls, the hands, the ledger
      cleanups.push(initBelief(mainEl));

      // S5–S6 — the house recap + visit
      cleanups.push(initHouse(mainEl));

      cleanups.push(bindThresholdLinks(mainEl));
    });

    refreshScrollTriggers();
    initSmoothScroll({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    revealFromThreshold();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
