/**
 * Yankee Furniture — Completed Projects page entry (12 — "The Residents")
 * Journey: Threshold + establishing photo → The Register (voices first) →
 * The Essay (one residency, start to finish) → Start yours → Front Door footer.
 * Proof lives in other people's words — so the client voice speaks first.
 */

import { initPage } from '@scripts/main.js';
import { unsplashSrcset } from '@utils/image.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { initRegister } from '@components/projects/register.js';
import { initEssay } from '@components/projects/essay.js';
import { createElement, qs } from '@utils/dom.js';

initPage({
  pageId: 'gallery-completed-projects',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1 — threshold + establishing photograph
      const photo = createElement('div', { class: 'yf-about__photo' }, [
        createElement('img', {
          src:
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2000&q=80',
          srcset: unsplashSrcset('https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2000&q=80'),
          sizes: '100vw',
          alt: 'A completed Yankee living room, wide and empty before the family arrives',
          class: 'yf-about__photo-img',
          decoding: 'async',
        }),
      ]);

      mountThreshold(mainEl, {
        eyebrow: '07 · COMPLETED PROJECTS · THE RESIDENTS',
        headline: 'Every room was once empty.',
        body:
          'Residencies — whole rooms drawn around real lives. The furniture is only half ' +
          'the story; the other half is told by the people who live with it.',
        extra: photo,
        label: 'The Residents',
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

      // S2 — the register (voices first)
      cleanups.push(initRegister(mainEl));

      // S3–S4 — the essay + start yours
      cleanups.push(initEssay(mainEl));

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
