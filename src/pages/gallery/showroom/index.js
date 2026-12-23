/**
 * Yankee Furniture — Showroom page entry (11 — "Open House")
 * Journey: Threshold + practical info strip → The Arrival (Arrive/Sit/Talk) →
 * On Display → The Visitor Card (lift, copy-address, foil edge) → Book →
 * Front Door footer. This page is an invitation to visit, not a showroom.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { initShowroom } from '@components/showroom/visitor.js';
import { mountVideoBand } from '@components/shared/video-band.js';
import { createElement, qs } from '@utils/dom.js';

initPage({
  pageId: 'gallery-showroom',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1 — threshold + practical info strip
      const strip = createElement('p', { class: 'yf-showroom__strip yf-eyebrow' }, [
        'OWERRI · MON–SAT · 9AM–6PM · WALK IN OR BOOK',
      ]);

      mountThreshold(mainEl, {
        eyebrow: '06 · SHOWROOM · OPEN HOUSE',
        headline: 'The door is open.',
        body:
          'The showroom is on Egbu Road, Owerri — the ground floor of the workshop. ' +
          'Come sit in the furniture. No appointment needed; the kettle is usually on.',
        extra: strip,
        label: 'Open House',
      });

      // S2 — showroom walkthrough film
      cleanups.push(
        mountVideoBand(mainEl, {
          id: 'showroom-film',
          eyebrow: 'Flagship Walkthrough · 24 Egbu Road',
          title: 'Step inside before you visit.',
          copy: 'A quiet pass through the ground-floor rooms at dusk — warm lamplight, deep seating, and space to linger.',
          src: 'https://videos.pexels.com/video-files/4301617/4301617-hd_1920_1080_30fps.mp4',
          poster:
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80',
          duration: '00:16',
          meta: '24 Egbu Road · Owerri',
          variant: 'cinema',
          theme: 'dark',
          ctaLabel: 'Explore completed projects',
          ctaHref: '/gallery/completed-projects/',
        })
      );

      // S3–S5 — arrival rows, on-display, visitor card, booking band
      cleanups.push(initShowroom(mainEl));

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
