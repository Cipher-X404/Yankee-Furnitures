/**
 * Yankee Furniture — collections-living-room entry
 * Rebuilt collection world. Uses shared global runtime from @scripts/main.js
 * (GSAP, smooth scroll, preloader, slim top bar + front door footer).
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initLivingWorld } from '@components/collection-worlds/living-world.js';
import { getActiveMain } from '@utils/dom.js';

export function mount() {
  initPage({
  pageId: 'collections-living-room',
  onInit: () => {
    const mainEl = getActiveMain();
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      cleanups.push(initLivingWorld(mainEl));
    });

    refreshScrollTriggers();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
}

