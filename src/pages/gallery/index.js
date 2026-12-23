/**
 * Yankee Furniture — Rebuilt Gallery Page Entry
 * S1: WebGL Edge Blur Marquee Hero (dark #0D0D0F)
 * S2: Shoppable Gallery Archive with Grid/Index toggle & live filters (light #F7F3EE)
 * S3: Showroom & Completed Projects dual portal band (dark #0D0D0F)
 * S4: Shared monumental YANKEE footer
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { mountEdgeBlurMarqueeHero } from '@components/gallery/edge-blur-marquee-hero.js';
import { initGalleryArchive } from '@components/gallery/contact-sheet.js';
import { mountGalleryMotionReels } from '@components/gallery/motion-reels.js';
import { GALLERY_MARQUEE_ROWS } from '@data/gallery.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'gallery',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    // S1: WebGL Edge Blur Marquee Hero (adapted to Yankee Furniture's Vanilla JS stack)
    const marqueeHero = mountEdgeBlurMarqueeHero(mainEl, {
      rowImages: GALLERY_MARQUEE_ROWS,
      rows: 3,
      directions: ['ltr', 'rtl', 'ltr'],
      speed: 34,
      draggable: true,
      dragMode: 'row',
      hoverPause: false,
      cardWidth: 340,
      cardHeight: 250,
      phoneCardWidth: 168,
      phoneCardHeight: 128,
      cardGap: 24,
      rowGap: 24,
      radius: 6,
      sharp: 52,
      curve: 84,
      depth: 66,
      blur: 16,
      stretch: 132,
      smear: 50,
      rainbow: 20,
      wobble: 16,
      backdrop: true,
      backdropShape: 'oval',
      backdropWidth: 64,
      backdropHeight: 74,
      backdropSoftness: 24,
      backdropOpacity: 88,
      backdropBlur: 12,
      eyebrow: 'YANKEE FURNITURE · OWERRI ARCHIVE',
      headline: 'Rooms, objects & quiet craft.',
      subheadline:
        'Three drifting rows from our workshop and residences. Drag any row sideways, or step down into the full edit.',
      buttonText: 'Browse the edit',
      buttonHref: '#gallery-catalog',
      secondaryText: 'Visit showroom',
      secondaryHref: '/gallery/showroom/',
    });
    cleanups.push(marqueeHero.destroy);
    cleanups.push(initMagneticTargets(marqueeHero.el));

    // S2–S4: Still archive, Motion Reels video showcase, and dual portals
    const pageContext = createScopedAnimation(mainEl, () => {
      cleanups.push(initGalleryArchive(mainEl));
      cleanups.push(mountGalleryMotionReels(mainEl));
    });

    refreshScrollTriggers();
    initSmoothScroll({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
