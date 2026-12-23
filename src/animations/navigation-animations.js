/**
 * Yankee Furniture — Navigation GSAP Choreography
 * Handles overlay open/close, 0.3s sans-to-serif crossfade, dropdown accordion, and image swap.
 */

import { initGSAP, gsap } from './gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { mediaSize } from '@data/media-dims.js';

/**
 * Sets initial static font states (COLLECTIONS and ABOUT in serif; others in sans).
 * @param {HTMLElement[]} itemEls
 */
export function setInitialFontStates(itemEls) {
  initGSAP();
  itemEls.forEach((itemEl) => {
    const isSerif = itemEl.dataset.initialFont === 'serif';
    const sansEl = itemEl.querySelector('.yf-nav-item__label--sans');
    const serifEl = itemEl.querySelector('.yf-nav-item__label--serif');
    if (sansEl && serifEl) {
      gsap.set(sansEl, { opacity: isSerif ? 0 : 1 });
      gsap.set(serifEl, { opacity: isSerif ? 1 : 0 });
    }
  });
}

/**
 * Crossfades the active/hovered link into Cormorant Garamond serif while reverting others to sans.
 * @param {HTMLElement[]} itemEls
 * @param {HTMLElement} activeItemEl
 */
export function crossfadeNavFonts(itemEls, activeItemEl) {
  const duration = prefersReducedMotion() ? 0 : 0.3;

  itemEls.forEach((itemEl) => {
    const sansEl = itemEl.querySelector('.yf-nav-item__label--sans');
    const serifEl = itemEl.querySelector('.yf-nav-item__label--serif');
    if (!sansEl || !serifEl) return;

    const isTarget = itemEl === activeItemEl;
    gsap.to(serifEl, {
      opacity: isTarget ? 1 : 0,
      duration,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sansEl, {
      opacity: isTarget ? 0 : 1,
      duration,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  });
}

/**
 * Smoothly expands or collapses a navigation dropdown list.
 * @param {HTMLElement} wrapEl
 * @param {boolean} expand
 */
export function animateDropdown(wrapEl, expand) {
  if (!wrapEl) return;
  const duration = prefersReducedMotion() ? 0 : 0.35;

  if (expand) {
    wrapEl.hidden = false;
    gsap.fromTo(
      wrapEl,
      { height: 0, opacity: 0 },
      {
        height: 'auto',
        opacity: 1,
        duration,
        ease: 'power3.out',
        overwrite: true,
        onComplete: () => {
          wrapEl.style.height = 'auto';
        },
      }
    );
  } else {
    gsap.to(wrapEl, {
      height: 0,
      opacity: 0,
      duration: prefersReducedMotion() ? 0 : 0.25,
      ease: 'power2.inOut',
      overwrite: true,
      onComplete: () => {
        wrapEl.hidden = true;
      },
    });
  }
}

/**
 * Swaps the tilted preview image with a subtle GSAP fade/scale transition.
 * @param {HTMLImageElement | null} imgEl
 * @param {string} nextSrc
 * @param {string} nextAlt
 */
export function swapNavPreview(imgEl, nextSrc, nextAlt) {
  const dims = mediaSize(nextSrc);
  const isArt = nextSrc.startsWith('/images/art/');
  const isRoom = nextSrc.startsWith('/images/rooms/');
  const thumbPath = isArt
    ? `/images/art/thumbs/${nextSrc.split('/').pop()}`
    : isRoom
      ? `/images/rooms/thumbs/${nextSrc.split('/').pop()}`
      : null;
  const thumbDims = thumbPath ? mediaSize(thumbPath) : null;
  imgEl.src = nextSrc;
  if (nextAlt) imgEl.alt = nextAlt;
  if (dims) {
    imgEl.width = dims.width;
    imgEl.height = dims.height;
  } else {
    imgEl.removeAttribute('width');
    imgEl.removeAttribute('height');
  }
  if (thumbDims && dims) {
    imgEl.srcset = `${thumbPath} ${thumbDims.width}w, ${nextSrc} ${dims.width}w`;
    imgEl.sizes = '(min-width: 48rem) 26vw, 100vw';
  } else {
    imgEl.removeAttribute('srcset');
    imgEl.removeAttribute('sizes');
  }
}

export function animatePreviewImage(imgEl, nextSrc, nextAlt) {
  if (!imgEl || !nextSrc || imgEl.dataset.activeSrc === nextSrc) return;
  imgEl.dataset.activeSrc = nextSrc;

  if (prefersReducedMotion()) {
    swapNavPreview(imgEl, nextSrc, nextAlt);
    return;
  }

  gsap.killTweensOf(imgEl);
  gsap.to(imgEl, {
    opacity: 0.2,
    scale: 0.97,
    duration: 0.16,
    ease: 'power2.in',
    onComplete: () => {
      swapNavPreview(imgEl, nextSrc, nextAlt);
      gsap.to(imgEl, {
        opacity: 1,
        scale: 1,
        duration: 0.28,
        ease: 'power2.out',
      });
    },
  });
}

/**
 * Creates open and close GSAP timelines for the fullscreen navigation overlay (< 1s total).
 * @param {HTMLElement | null} overlayEl
 */
export function createNavigationAnimations(overlayEl) {
  initGSAP();

  if (!overlayEl) {
    return {
      open: () => {},
      close: (cb) => cb?.(),
      destroy: () => {},
    };
  }

  let activeTimeline = null;

  const getTargets = () => ({
    topItems: overlayEl.querySelectorAll('.yf-nav-bar > *'),
    links: overlayEl.querySelectorAll('.yf-nav-item__link, .yf-nav-item__toggle'),
    indices: overlayEl.querySelectorAll('.yf-nav-item__index'),
    visual: overlayEl.querySelector('.yf-nav-visual__img'),
    bottomItems: overlayEl.querySelectorAll('.yf-nav-bottom > *'),
  });

  return {
    open(onComplete) {
      activeTimeline?.kill();
      const { topItems, links, indices, visual, bottomItems } = getTargets();

      if (prefersReducedMotion()) {
        gsap.set(overlayEl, { opacity: 1 });
        gsap.set([...topItems, ...links, ...indices, visual, ...bottomItems], {
          clearProps: 'all',
        });
        onComplete?.();
        return;
      }

      activeTimeline = gsap.timeline({ onComplete });
      activeTimeline
        .fromTo(overlayEl, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' }, 0)
        .fromTo(
          topItems,
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power3.out' },
          0.08
        )
        .fromTo(
          links,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.055, ease: 'power3.out' },
          0.1
        )
        .fromTo(
          indices,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, stagger: 0.055, ease: 'power2.out' },
          0.16
        )
        .fromTo(
          visual,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' },
          0.18
        )
        .fromTo(
          bottomItems,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power3.out' },
          0.22
        );
    },

    close(onComplete) {
      activeTimeline?.kill();
      const { topItems, links, indices, visual, bottomItems } = getTargets();

      if (prefersReducedMotion()) {
        onComplete?.();
        return;
      }

      activeTimeline = gsap.timeline({ onComplete });
      activeTimeline
        .to(
          links,
          { yPercent: -60, opacity: 0, duration: 0.28, stagger: 0.025, ease: 'power2.in' },
          0
        )
        .to(
          [...indices, visual, ...topItems, ...bottomItems],
          { opacity: 0, duration: 0.24, ease: 'power2.in' },
          0.04
        )
        .to(overlayEl, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0.14);
    },

    destroy() {
      activeTimeline?.kill();
      activeTimeline = null;
    },
  };
}
