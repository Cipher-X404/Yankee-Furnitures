/**
 * Yankee Furniture — Lenis Smooth Scrolling & ScrollTrigger Synchronization
 * Respects reduced-motion preferences and avoids overhead on non-scrollable pages.
 */

import Lenis from 'lenis';
import { initGSAP, gsap, ScrollTrigger } from './gsap-config.js';
import { isPageScrollable, onReducedMotionChange, prefersReducedMotion, debounce } from '@utils/device.js';

let lenisInstance = null;
let tickerCallback = null;
let unsubscribeMotionChange = null;
let resizeHandler = null;

/**
 * Initializes Lenis and synchronizes it with GSAP's ticker and ScrollTrigger.
 * Skips activation if reduced motion is preferred or the page has no scrollable overflow.
 * @param {import('lenis').LenisOptions} [options={}]
 * @returns {Lenis | null}
 */
export function initSmoothScroll(options = {}) {
  initGSAP();

  if (lenisInstance) {
    return lenisInstance;
  }

  if (prefersReducedMotion() || !isPageScrollable()) {
    return null;
  }

  lenisInstance = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    ...options,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  tickerCallback = (time) => {
    lenisInstance?.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  if (!unsubscribeMotionChange) {
    unsubscribeMotionChange = onReducedMotionChange((reduced) => {
      if (reduced) {
        destroySmoothScroll();
      } else if (!lenisInstance && isPageScrollable()) {
        initSmoothScroll(options);
      }
    });
  }

  if (!resizeHandler) {
    resizeHandler = debounce(() => {
      if (!isPageScrollable() && lenisInstance) {
        destroySmoothScroll({ keepWatchers: true });
      } else if (isPageScrollable() && !lenisInstance && !prefersReducedMotion()) {
        initSmoothScroll(options);
      } else if (lenisInstance) {
        ScrollTrigger.refresh();
      }
    }, 200);
    window.addEventListener('resize', resizeHandler);
  }

  return lenisInstance;
}

/**
 * Tears down Lenis and removes the GSAP ticker listener cleanly.
 * @param {{ keepWatchers?: boolean }} [config={}]
 */
export function destroySmoothScroll(config = {}) {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }

  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }

  if (!config.keepWatchers) {
    if (unsubscribeMotionChange) {
      unsubscribeMotionChange();
      unsubscribeMotionChange = null;
    }

    if (resizeHandler) {
      window.removeEventListener('resize', resizeHandler);
      resizeHandler = null;
    }
  }
}

/**
 * Returns the active Lenis instance, if initialized.
 * @returns {Lenis | null}
 */
export function getLenis() {
  return lenisInstance;
}

/**
 * Pauses or resumes smooth scrolling (e.g. when fullscreen navigation opens).
 * @param {boolean} paused
 */
export function setSmoothScrollPaused(paused) {
  if (!lenisInstance) return;
  if (paused) {
    lenisInstance.stop();
  } else {
    lenisInstance.start();
  }
}

/**
 * Placeholder hook for future scroll-triggered animations.
 */
export function initScrollAnimations() {
  initGSAP();
}
