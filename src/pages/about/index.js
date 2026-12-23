/**
 * Yankee Furniture — About page entry (09 — "The Measured House")
 *
 * The About page is drawn as an architectural sheet: a cover sheet with a
 * navigable contents rail, a held plate sequence of how a piece is made, the
 * workshop's belief written as specification clauses, the makers as numbered
 * stations, a schedule of materials and the workshop record, the site's own
 * floor plan, and a title-block colophon that invites you in.
 *
 * Sections (S0–S6):
 *   00 Front Matter · 01 Making · 02 Belief · 03 The Hands
 *   04 Specimen · 05 The Plan · 06 Colophon
 */

import { initPage } from '@scripts/main.js';
import {
  createScopedAnimation,
  refreshScrollTriggers,
} from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { mountMatter, initMatterIndex } from '@components/about/matter.js';
import { initMaking } from '@components/about/making.js';
import { initBelief } from '@components/about/belief.js';
import { initHouse } from '@components/about/house.js';
import { mountVideoBand } from '@components/shared/video-band.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'about',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      mountMatter(mainEl); // S0 — front matter (cover sheet + contents rail)
      cleanups.push(initMaking(mainEl)); // S1 — making (plate sequence)
      cleanups.push(
        mountVideoBand(mainEl, {
          id: 'studio-film',
          eyebrow: 'Studio Film · In Motion',
          title: 'Inside the finished rooms.',
          copy: 'See how joinery, warm timber tones, and soft evening light come together once a Yankee piece settles into real architecture.',
          src: 'https://videos.pexels.com/video-files/7578540/7578540-hd_1920_1080_30fps.mp4',
          poster:
            'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=1400&q=80',
          duration: '00:18',
          meta: 'Owerri Studio · HD',
          variant: 'split',
          theme: 'dark',
          ctaLabel: 'Visit the showroom',
          ctaHref: '/gallery/showroom/',
        })
      );
      cleanups.push(initBelief(mainEl)); // S2–S4 — belief · the hands · specimen
      cleanups.push(initHouse(mainEl)); // S5–S6 — the plan · the colophon
      cleanups.push(initMatterIndex()); // contents rail: scroll-spy + smooth scroll
      cleanups.push(bindThresholdLinks(mainEl));
      cleanups.push(initMagneticTargets(mainEl));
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
