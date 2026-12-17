/**
 * Yankee Furniture — Custom Cursor Controller (Desktop Fine Pointer Only)
 * Supports:
 * - Double/Ring overlay cursor over the fullscreen navigation overlay
 * - Spotlight Cursor over cinematic hero sections ([data-cursor-mode="spotlight"])
 * - Magnetic Cursor on buttons and CTAs ([data-cursor-magnetic])
 */

import { SITE_CONFIG } from '@data/site-config.js';
import { initGSAP, gsap } from '@animations/gsap-config.js';
import { createElement, on, qsa } from '@utils/dom.js';
import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';

let initialized = false;
let cursorEl = null;
let spotlightEl = null;
let cleanupFns = [];

/**
 * Initializes the custom cursor and hero spotlight cursor for fine-pointer desktop devices.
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

  const moveX = gsap.quickTo(cursorEl, 'x', { duration: 0.35, ease: 'power3.out' });
  const moveY = gsap.quickTo(cursorEl, 'y', { duration: 0.35, ease: 'power3.out' });
  const spotX = gsap.quickTo(spotlightEl, 'x', { duration: 0.55, ease: 'power3.out' });
  const spotY = gsap.quickTo(spotlightEl, 'y', { duration: 0.55, ease: 'power3.out' });

  const handlePointerMove = (event) => {
    const overOverlay = document.body.dataset.navState === 'open';
    if (overOverlay) {
      spotlightEl.classList.remove('is-visible');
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

    const spotlightTarget =
      event.target instanceof Element ? event.target.closest('[data-cursor-mode="spotlight"]') : null;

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
 * Immediately hides the custom cursor (e.g. when overlay closes).
 */
export function hideCustomCursor() {
  cursorEl?.classList.remove('is-visible');
  spotlightEl?.classList.remove('is-visible');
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
  initialized = false;
}
