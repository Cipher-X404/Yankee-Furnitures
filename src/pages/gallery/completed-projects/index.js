/**
 * Yankee Furniture — Completed Projects Page Entry ("The Screening Monograph")
 * Six-section cinema & architectural residency archive:
 *   S1. Widescreen Cinema Opening (monograph-hero.js)
 *   S2. Screening Room Video Theatre (screening-room.js)
 *   S3. Residency Monograph Chapters (residency-chapters.js)
 *   S4. Horizontal Process Filmstrip (process-reel.js)
 *   S5. Client Voices Stage (voices-wall.js)
 *   S6. Closing Commission Spread (commission-close.js)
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

