/**
 * Yankee Furniture — Custom Cursor Controller (Desktop Fine Pointer Only)
 * Implements modes documented in ANIMATIONS.md §1:
 * - Double/Ring overlay cursor over the fullscreen navigation overlay
 * - Spotlight Cursor over cinematic hero sections ([data-cursor-mode="spotlight"])
 * - Text Cursor over showcase/edition cards ([data-cursor-text="VIEW"])
 * - Image Preview Cursor over room directory rows ([data-cursor-preview="<url>"])
 * - Magnetic Cursor on buttons and CTAs ([data-cursor-magnetic])
 */

import { SITE_CONFIG } from '@data/site-config.js';
import { initGSAP, gsap } from '@animations/gsap-config.js';
import { createElement, on, qsa } from '@utils/dom.js';
import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';
import { mediaSize } from '@data/media-dims.js';

let initialized = false;
let cursorEl = null;
let spotlightEl = null;
let textCursorEl = null;
let previewCursorEl = null;
let previewImgEl = null;
let cleanupFns = [];

/**
 * Initializes the custom cursor system for fine-pointer desktop devices.
 */
export function initCustomCursor() {
  if (initialized) return;
  if (!SITE_CONFIG.features.customCursor || !hasFinePointer() || prefersReducedMotion()) {
    return;
  }

  initGSAP();

  cursorEl = createElement('div', {
    class: 'yf-cursor',
    'data-component': 'custom-cursor',
    'aria-hidden': 'true',
  });
  document.body.appendChild(cursorEl);

  spotlightEl = createElement('div', {
    class: 'yf-cursor-spotlight',
    'data-component': 'spotlight-cursor',
    'aria-hidden': 'true',
  });
  document.body.appendChild(spotlightEl);

  textCursorEl = createElement('div', {
    class: 'yf-cursor-text',
    'data-component': 'text-cursor',
    'aria-hidden': 'true',
  });
  document.body.appendChild(textCursorEl);

  previewImgEl = createElement('img', {
    class: 'yf-cursor-preview__img',
    alt: '',
    loading: 'eager',
    decoding: 'async',
  });
  previewCursorEl = createElement(
    'div',
    {
      class: 'yf-cursor-preview',
      'data-component': 'image-preview-cursor',
      'aria-hidden': 'true',
    },
    [previewImgEl]
  );
  document.body.appendChild(previewCursorEl);

  const moveX = gsap.quickTo(cursorEl, 'x', { duration: 0.35, ease: 'power3.out' });
  const moveY = gsap.quickTo(cursorEl, 'y', { duration: 0.35, ease: 'power3.out' });
  const spotX = gsap.quickTo(spotlightEl, 'x', { duration: 0.55, ease: 'power3.out' });
  const spotY = gsap.quickTo(spotlightEl, 'y', { duration: 0.55, ease: 'power3.out' });
  const textX = gsap.quickTo(textCursorEl, 'x', { duration: 0.28, ease: 'power3.out' });
  const textY = gsap.quickTo(textCursorEl, 'y', { duration: 0.28, ease: 'power3.out' });
  const prevX = gsap.quickTo(previewCursorEl, 'x', { duration: 0.36, ease: 'power3.out' });
  const prevY = gsap.quickTo(previewCursorEl, 'y', { duration: 0.36, ease: 'power3.out' });

  const hideAllSecondary = () => {
    textCursorEl?.classList.remove('is-visible');
    previewCursorEl?.classList.remove('is-visible');
  };

  const handlePointerMove = (event) => {
    const overOverlay = document.body.dataset.navState === 'open';
    if (overOverlay) {
      spotlightEl.classList.remove('is-visible');
      hideAllSecondary();
      if (!cursorEl.classList.contains('is-visible')) {
        gsap.set(cursorEl, { x: event.clientX, y: event.clientY });
        cursorEl.classList.add('is-visible');
      } else {
        moveX(event.clientX);
        moveY(event.clientY);
      }
      return;
    }

    cursorEl.classList.remove('is-visible');
    const target = event.target instanceof Element ? event.target : null;

    // Image Preview Cursor (ANIMATIONS.md §1)
    const previewTarget = target ? target.closest('[data-cursor-preview]') : null;
    if (previewTarget) {
      spotlightEl.classList.remove('is-visible');
      textCursorEl.classList.remove('is-visible');
      const nextSrc = previewTarget.getAttribute('data-cursor-preview') || '';
      const isArtPreview = nextSrc.includes('/images/art/') || previewTarget.dataset.cursorPreviewFit === 'contain';
      previewCursorEl.classList.toggle('is-art-preview', isArtPreview);
      if (nextSrc && previewImgEl.dataset.activeSrc !== nextSrc) {
        previewImgEl.dataset.activeSrc = nextSrc;
        previewImgEl.src = nextSrc;
        const dims = mediaSize(nextSrc);
        if (dims) {
          previewImgEl.width = dims.width;
          previewImgEl.height = dims.height;
        }
        const isArt = nextSrc.startsWith('/images/art/');
        const thumbPath = isArt
          ? `/images/art/thumbs/${nextSrc.split('/').pop()}`
          : nextSrc.startsWith('/images/rooms/')
            ? `/images/rooms/thumbs/${nextSrc.split('/').pop()}`
            : null;
        const thumbDims = thumbPath ? mediaSize(thumbPath) : null;
        if (thumbDims && dims) {
          previewImgEl.srcset = `${thumbPath} ${thumbDims.width}w, ${nextSrc} ${dims.width}w`;
          previewImgEl.sizes = '220px';
        } else {
          previewImgEl.removeAttribute('srcset');
          previewImgEl.removeAttribute('sizes');
        }
      }
      if (!previewCursorEl.classList.contains('is-visible')) {
        gsap.set(previewCursorEl, { x: event.clientX + 26, y: event.clientY - 12 });
        previewCursorEl.classList.add('is-visible');
      } else {
        prevX(event.clientX + 26);
        prevY(event.clientY - 12);
      }
      return;
    }
    previewCursorEl.classList.remove('is-visible');

    // Text Cursor (ANIMATIONS.md §1)
    const textTarget = target ? target.closest('[data-cursor-text]') : null;
    if (textTarget) {
      spotlightEl.classList.remove('is-visible');
      const label = textTarget.getAttribute('data-cursor-text') || 'VIEW';
      if (textCursorEl.textContent !== label) {
        textCursorEl.textContent = label;
      }
      if (!textCursorEl.classList.contains('is-visible')) {
        gsap.set(textCursorEl, { x: event.clientX, y: event.clientY });
        textCursorEl.classList.add('is-visible');
      } else {
        textX(event.clientX);
        textY(event.clientY);
      }
      return;
    }
    textCursorEl.classList.remove('is-visible');

    // Spotlight Cursor (ANIMATIONS.md §1)
    const spotlightTarget = target ? target.closest('[data-cursor-mode="spotlight"]') : null;
    if (spotlightTarget) {
      if (!spotlightEl.classList.contains('is-visible')) {
        gsap.set(spotlightEl, { x: event.clientX, y: event.clientY });
        spotlightEl.classList.add('is-visible');
      } else {
        spotX(event.clientX);
        spotY(event.clientY);
      }
    } else {
      spotlightEl.classList.remove('is-visible');
    }
  };

  const handlePointerLeave = () => {
    cursorEl?.classList.remove('is-visible');
    spotlightEl?.classList.remove('is-visible');
    hideAllSecondary();
  };

  cleanupFns.push(on(window, 'pointermove', handlePointerMove, { passive: true }));
  cleanupFns.push(on(document, 'mouseleave', handlePointerLeave));
  cleanupFns.push(on(window, 'blur', handlePointerLeave));

  initialized = true;
}

/**
 * Attaches Magnetic Cursor behavior (ANIMATIONS.md §1) to CTA buttons within scope.
 * Guarded by fine-pointer and reduced-motion checks.
 * @param {ParentNode} [scope=document]
 * @returns {() => void} Cleanup callback
 */
export function initMagneticTargets(scope = document) {
  if (!SITE_CONFIG.features.customCursor || !hasFinePointer() || prefersReducedMotion()) {
    return () => {};
  }

  initGSAP();
  const targets = qsa('[data-cursor-magnetic]', scope);
  const localCleanups = [];

  targets.forEach((el) => {
    const strength = Number(el.getAttribute('data-magnetic-strength')) || 0.24;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

    const onMove = (event) => {
      const rect = el.getBoundingClientRect();
      const relX = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const relY = (event.clientY - (rect.top + rect.height / 2)) * strength;
      xTo(relX);
      yTo(relY);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    localCleanups.push(on(el, 'pointermove', onMove, { passive: true }));
    localCleanups.push(on(el, 'pointerleave', onLeave));
    localCleanups.push(() => {
      gsap.set(el, { clearProps: 'x,y' });
    });
  });

  return () => {
    localCleanups.forEach((fn) => fn());
  };
}

/**
 * Immediately hides all custom cursor elements (e.g. when overlay closes).
 */
export function hideCustomCursor() {
  cursorEl?.classList.remove('is-visible');
  spotlightEl?.classList.remove('is-visible');
  textCursorEl?.classList.remove('is-visible');
  previewCursorEl?.classList.remove('is-visible');
}

/**
 * Cleans up custom cursor listeners and DOM nodes.
 */
export function destroyCustomCursor() {
  cleanupFns.forEach((off) => off());
  cleanupFns = [];
  cursorEl?.remove();
  cursorEl = null;
  spotlightEl?.remove();
  spotlightEl = null;
  textCursorEl?.remove();
  textCursorEl = null;
  previewCursorEl?.remove();
  previewCursorEl = null;
  previewImgEl = null;
  initialized = false;
}
