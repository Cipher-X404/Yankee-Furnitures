/**
 * Yankee Furniture — Collections Page Entry (02)
 * Eight-section architectural & editorial collection showcase powered by GSAP:
 *   1. Mosaic Opening (mosaic-opening.js)
 *   2. Observation Study (observation-study.js)
 *   3. Synchronized Blueprint & Room Atlas (blueprint-atlas.js)
 *   4. Counterpoint — Gathering & Solitude (counterpoint-axis.js)
 *   5. Interactive Piece Catalog + Flip + Compare (piece-catalog.js)
 *   6. Dusk Lamplight Stage (atmosphere-stage.js)
 *   7. Completed Residences Connections (residences-connections.js)
 *   8. Whole-House Commission & Return (commission-return.js)
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { mountMosaicOpening } from '@components/collections/mosaic-opening.js';
import { mountObservationStudy } from '@components/collections/observation-study.js';
import { mountBlueprintAtlas } from '@components/collections/blueprint-atlas.js';
import { mountCounterpointAxis } from '@components/collections/counterpoint-axis.js';
import { mountPieceCatalog } from '@components/collections/piece-catalog.js';
import { mountAtmosphereStage } from '@components/collections/atmosphere-stage.js';
import { mountResidencesConnections } from '@components/collections/residences-connections.js';
import { mountCommissionReturn } from '@components/collections/commission-return.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // Mount all 8 sections strictly top-to-bottom so ScrollTrigger order matches document flow
      cleanups.push(mountMosaicOpening(mainEl));
      cleanups.push(mountObservationStudy(mainEl));
      cleanups.push(mountBlueprintAtlas(mainEl));
      cleanups.push(mountCounterpointAxis(mainEl));
      cleanups.push(mountPieceCatalog(mainEl));
      cleanups.push(mountAtmosphereStage(mainEl));
      cleanups.push(mountResidencesConnections(mainEl));
      cleanups.push(mountCommissionReturn(mainEl));

      cleanups.push(bindThresholdLinks(mainEl));
      initMagneticTargets(mainEl);
    });

    refreshScrollTriggers();
    initSmoothScroll({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    revealFromThreshold();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
