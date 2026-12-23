/**
 * Yankee Furniture — collections-interior-design entry
 * Rebuilt collection world. Uses shared global runtime from @scripts/main.js
 * (GSAP, smooth scroll, preloader, slim top bar + front door footer).
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initInteriorWorld } from '@components/collection-worlds/interior-world.js';
import { getActiveMain } from '@utils/dom.js';

export function mount() {
  initPage({
  pageId: 'collections-interior-design',
  onInit: () => {
    const mainEl = getActiveMain();
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      cleanups.push(initInteriorWorld(mainEl));
    });

    refreshScrollTriggers();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
}

