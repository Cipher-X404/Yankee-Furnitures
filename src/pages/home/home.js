import { initPage } from '@scripts/main.js';
import { mountMansionHero } from '@components/hero/mansion-hero.js';
import { initHeroAnimations } from '@animations/hero-animations.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { qs } from '@utils/dom.js';
import { initCraftOpening } from '@components/home/craft-opening.js';
import { initSignatureEditions } from '@components/home/signature-editions.js';
import { initRoomDirectory } from '@components/home/room-directory.js';
import { initFeaturedResidency } from '@components/home/featured-residency.js';
import { initMaterialLedger } from '@components/home/material-ledger.js';
import { initShowroomStage } from '@components/home/showroom-stage.js';

initPage({
  pageId: 'home',
  onInit: () => {
    const mainEl = qs('#main-content');

    // S1: Mansion hero (untouched)
    const heroEl = mountMansionHero(mainEl);
    const cleanupHero = initHeroAnimations(heroEl);

    // S2–S7: Rebuilt editorial & commerce homepage inside one scoped gsap.context()
    const pageCleanups = [];
    const pageContext = createScopedAnimation(mainEl, () => {
      pageCleanups.push(initCraftOpening(mainEl));
      pageCleanups.push(initSignatureEditions(mainEl));
      pageCleanups.push(initRoomDirectory(mainEl));
      pageCleanups.push(initFeaturedResidency(mainEl));
      pageCleanups.push(initMaterialLedger(mainEl));
      pageCleanups.push(initShowroomStage(mainEl));
    });

    // Refresh ScrollTrigger measurements first so pin-spacer height is active, then boot Lenis
    refreshScrollTriggers();
    initSmoothScroll({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });

    return () => {
      cleanupHero();
      pageCleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
