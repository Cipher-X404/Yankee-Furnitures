import { initPage } from '@scripts/main.js';
import { mountMansionHero } from '@components/hero/mansion-hero.js';
import { initHeroAnimations } from '@animations/hero-animations.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { refreshScrollTriggers } from '@animations/animation-utils.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'home',
  onInit: () => {
    const mainEl = qs('#main-content');
    const heroEl = mountMansionHero(mainEl);
    const cleanupHero = initHeroAnimations(heroEl);

    // Refresh ScrollTrigger measurements first so pin-spacer height is active, then boot responsive Lenis
    refreshScrollTriggers();
    initSmoothScroll({ duration: 1.4, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });

    return () => {
      cleanupHero();
    };
  },
});
