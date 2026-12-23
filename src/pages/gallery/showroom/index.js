/**
 * Yankee Furniture — Showroom page entry (11 — "Open House")
 * Journey: Threshold + practical info strip → The Arrival (Arrive/Sit/Talk) →
 * On Display → The Visitor Card (lift, copy-address, foil edge) → Book →
 * Front Door footer. This page is an invitation to visit, not a showroom.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { initShowroom } from '@components/showroom/visitor.js';
import { createElement, getActiveMain } from '@utils/dom.js';

export function mount() {
  initPage({
  pageId: 'gallery-showroom',
  onInit: () => {
    const mainEl = getActiveMain();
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

      // S2–S5 — arrival rows, on-display, visitor card, booking band
      cleanups.push(initShowroom(mainEl));

    });

    refreshScrollTriggers();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
}

