/**
 * Yankee Furniture — Custom Cursor Controller (Desktop Fine Pointer Only)
 * Renders a 40px 1px white circle cursor with smooth gsap.quickTo lag over the overlay.
 */

import { SITE_CONFIG } from '@data/site-config.js';
import { initGSAP, gsap } from '@animations/gsap-config.js';
import { createElement, on } from '@utils/dom.js';
import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';

let initialized = false;
let cursorEl = null;
let cleanupFns = [];

/**
 * Initializes the custom cursor for fine-pointer desktop devices.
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

  const moveX = gsap.quickTo(cursorEl, 'x', { duration: 0.35, ease: 'power3.out' });
  const moveY = gsap.quickTo(cursorEl, 'y', { duration: 0.35, ease: 'power3.out' });

  const handlePointerMove = (event) => {
    const overOverlay = document.body.dataset.navState === 'open';
    if (!overOverlay) {
      cursorEl.classList.remove('is-visible');
      return;
    }

    if (!cursorEl.classList.contains('is-visible')) {
      gsap.set(cursorEl, { x: event.clientX, y: event.clientY });
      cursorEl.classList.add('is-visible');
    } else {
      moveX(event.clientX);
      moveY(event.clientY);
    }
  };

  const handlePointerLeave = () => {
    cursorEl?.classList.remove('is-visible');
  };

  cleanupFns.push(on(window, 'pointermove', handlePointerMove, { passive: true }));
  cleanupFns.push(on(document, 'mouseleave', handlePointerLeave));
  cleanupFns.push(on(window, 'blur', handlePointerLeave));

  initialized = true;
}

/**
 * Immediately hides the custom cursor (e.g. when overlay closes).
 */
export function hideCustomCursor() {
  cursorEl?.classList.remove('is-visible');
}

/**
 * Cleans up custom cursor listeners and DOM node.
 */
export function destroyCustomCursor() {
  cleanupFns.forEach((off) => off());
  cleanupFns = [];
  cursorEl?.remove();
  cursorEl = null;
  initialized = false;
}
