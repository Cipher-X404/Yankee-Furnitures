/**
 * Yankee Furniture — Collections page entry (02 — "The Floor Plan")
 * Journey: Threshold (intro + living plan diagram) → The Plan (6 rooms) →
 * Materials (filter-lighting) → Workshop → The Other Door → Front Door footer.
 * The diagram and the grid are one system (floor-plan.js).
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { createPlanDiagram, mountPlanGrid } from '@components/collections/floor-plan.js';
import { mountClosingBands } from '@components/collections/closing-bands.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1 — threshold + living plan diagram (two-column)
      const diagram = createPlanDiagram();
      mountThreshold(mainEl, {
        eyebrow: '02 · COLLECTIONS · THE FLOOR PLAN',
        headline: 'Six rooms. One house.',
        body:
          'Every Yankee piece belongs to a room. Walk the plan, enter the alcove that sounds ' +
          'like your life — or let us design the whole house around you.',
        aside: diagram.root,
        label: 'The floor plan',
      });
      diagram.drawIn();

      // S2/S3 — the plan grid + material wayfinding (one system with the diagram)
      cleanups.push(mountPlanGrid(mainEl, diagram));

      // S4/S5 — workshop note + the other door
      cleanups.push(mountClosingBands(mainEl));

      // Shared threshold transitions on every room tile
      cleanups.push(bindThresholdLinks(mainEl));
    });

    refreshScrollTriggers();
    initSmoothScroll({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    revealFromThreshold();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
