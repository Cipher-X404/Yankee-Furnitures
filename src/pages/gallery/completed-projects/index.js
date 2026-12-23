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
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { mountMonographHero } from '@components/projects/monograph-hero.js';
import { mountScreeningRoom } from '@components/projects/screening-room.js';
import { mountResidencyChapters } from '@components/projects/residency-chapters.js';
import { mountProcessReel } from '@components/projects/process-reel.js';
import { mountVoicesWall } from '@components/projects/voices-wall.js';
import { mountCommissionClose } from '@components/projects/commission-close.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'gallery-completed-projects',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      cleanups.push(mountMonographHero(mainEl));
      cleanups.push(mountScreeningRoom(mainEl));
      cleanups.push(mountResidencyChapters(mainEl));
      cleanups.push(mountProcessReel(mainEl));
      cleanups.push(mountVoicesWall(mainEl));
      cleanups.push(mountCommissionClose(mainEl));

      cleanups.push(bindThresholdLinks(mainEl));
      initMagneticTargets(mainEl);
    });

    refreshScrollTriggers();
    initSmoothScroll({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    revealFromThreshold();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
