import { initPage } from '@scripts/main.js';
import { mountMansionHero } from '@components/hero/mansion-hero.js';
import { initHeroAnimations } from '@animations/hero-animations.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { getActiveMain } from '@utils/dom.js';
import { initCraftOpening } from '@components/home/craft-opening.js';
import { initSignatureEditions } from '@components/home/signature-editions.js';
import { initRoomDirectory } from '@components/home/room-directory.js';
import { initHomePaintings } from '@components/home/paintings-portraits.js';
import { initFeaturedResidency } from '@components/home/featured-residency.js';
import { initMaterialLedger } from '@components/home/material-ledger.js';
import { initShowroomStage } from '@components/home/showroom-stage.js';
import { initRecentPlaced } from '@components/home/recent-placed.js';

export function mount() {
  initPage({
  pageId: 'home',
  onInit: () => {
    const mainEl = getActiveMain();

    // S1: Mansion hero (untouched)
    const heroEl = mountMansionHero(mainEl);
    const cleanupHero = initHeroAnimations(heroEl);

    // S2–S8: Editorial, commerce, Salon & collections homepage inside one scoped gsap.context()
    const pageCleanups = [];
    const pageContext = createScopedAnimation(mainEl, () => {
      pageCleanups.push(initCraftOpening(mainEl));
      pageCleanups.push(initSignatureEditions(mainEl));
      pageCleanups.push(initHomePaintings(mainEl));
      pageCleanups.push(initRoomDirectory(mainEl));
      pageCleanups.push(initFeaturedResidency(mainEl));
      pageCleanups.push(initRecentPlaced(mainEl));
      pageCleanups.push(initMaterialLedger(mainEl));
      pageCleanups.push(initShowroomStage(mainEl));
    });

    // Refresh ScrollTrigger measurements first so pin-spacer height is active, then boot Lenis
    refreshScrollTriggers();

    return () => {
      cleanupHero();
      pageCleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
}

