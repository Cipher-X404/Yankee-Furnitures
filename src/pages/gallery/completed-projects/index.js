/**
 * Yankee Furniture — Completed Projects page entry (12 — "The Residents")
 * Journey: Threshold + establishing photo → The Register (voices first) →
 * The Essay (one residency, start to finish) → Start yours → Front Door footer.
 * Proof lives in other people's words — so the client voice speaks first.
 */

import { initPage } from '@scripts/main.js';
import { localImg } from '@components/collection-worlds/shared.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { initRegister } from '@components/projects/register.js';
import { initEssay } from '@components/projects/essay.js';
import { createElement, getActiveMain } from '@utils/dom.js';

export function mount() {
  initPage({
  pageId: 'gallery-completed-projects',
  onInit: () => {
    const mainEl = getActiveMain();
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1 — threshold + establishing photograph
      const photo = createElement('div', { class: 'yf-about__photo' }, [
        localImg(
          '/images/rooms/living-emerald.webp',
          'Deep emerald velvet sectional sofa and low coffee tables in a bright double-height living room with garden windows',
          'yf-about__photo-img',
          { loading: 'eager' }
        ),
      ]);

      mountThreshold(mainEl, {
        eyebrow: 'Interior directions · Schemes and Salon',
        headline: 'Every room was once empty.',
        body:
          'Three studio design directions and styling studies showing how furniture, lighting, ' +
          'materials and original art come together — a starting point for your own commission, not staged claims of past clients.',
        extra: photo,
        label: 'Design Directions',
      });

      photo.classList.add('is-alive');

      // S2 — the register (voices first)
      cleanups.push(initRegister(mainEl));

      // S3–S4 — the essay + start yours
      cleanups.push(initEssay(mainEl));

    });

    refreshScrollTriggers();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
}

