import { initPage } from '@scripts/main.js';
import { mountMansionHero } from '@components/hero/mansion-hero.js';
import { initHeroAnimations } from '@animations/hero-animations.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { qs } from '@utils/dom.js';
import { initManifesto } from '@components/home/manifesto.js';
import { initTwoDoors } from '@components/home/two-doors.js';
import { initProvenance } from '@components/home/provenance.js';
import { initShowroomInvite } from '@components/home/showroom-invite.js';

initPage({
  pageId: 'home',
  onInit: () => {
    const mainEl = qs('#main-content');
    const heroEl = mountMansionHero(mainEl);
    const cleanupHero = initHeroAnimations(heroEl);

    // S2–S5: the walk continues below the hero. The hero above is untouched —
    // all content ScrollTriggers registered in one scoped gsap.context() (01-home-index.md §7.9)
    const pageCleanups = [];
    const pageContext = createScopedAnimation(mainEl, () => {
      pageCleanups.push(initManifesto(mainEl));
      pageCleanups.push(initTwoDoors(mainEl));
      pageCleanups.push(initProvenance(mainEl));
      pageCleanups.push(initShowroomInvite(mainEl));
    });

    // Refresh ScrollTrigger measurements first so pin-spacer height is active, then boot responsive Lenis
    refreshScrollTriggers();
    initSmoothScroll({ duration: 1.4, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });

    return () => {
      cleanupHero();
      pageCleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
