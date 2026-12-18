/**
 * Yankee Furniture — Lamp Reveal Utility (06-lighting.md)
 * On the Lighting page the lamp cursor becomes the mechanic: registered
 * elements are revealed by a radial mask that follows the pointer
 * (--lamp-x / --lamp-y custom properties, rAF-throttled).
 * Touch/reduced-motion never depend on it — see each consumer's fallback.
 */

import { on, qsa } from '@utils/dom.js';
import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';

let active = false;
let registered = [];
let frame = null;
let lastEvent = null;
const cleanupFns = [];

function updateVars() {
  frame = null;
  if (!lastEvent) return;
  registered.forEach((el) => {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--lamp-x', `${lastEvent.clientX - rect.left}px`);
    el.style.setProperty('--lamp-y', `${lastEvent.clientY - rect.top}px`);
  });
}

function scheduleUpdate(event) {
  lastEvent = event;
  if (frame === null) {
    frame = window.requestAnimationFrame(updateVars);
  }
}

/**
 * Enables lamp-mask tracking for the current page and registers elements
 * that should be revealed by the lamp. No-op under reduced motion / touch.
 * @param {HTMLElement[]} elements
 * @returns {() => void} Cleanup
 */
export function enableLampReveal(elements) {
  if (!hasFinePointer() || prefersReducedMotion()) {
    return () => {};
  }

  registered = registered.concat(elements);
  elements.forEach((el) => el.classList.add('yf-lamp-reveal'));

  if (!active) {
    cleanupFns.push(on(window, 'pointermove', scheduleUpdate, { passive: true }));
    cleanupFns.push(on(window, 'scroll', scheduleUpdate, { passive: true }));
    active = true;
  }

  return () => {
    registered = registered.filter((el) => !elements.includes(el));
  };
}

/**
 * Scans a scope for [data-lamp-reveal] elements and enables lamp reveal.
 * @param {ParentNode} scope
 * @returns {() => void} Cleanup
 */
export function enableLampRevealScope(scope) {
  return enableLampReveal(qsa('[data-lamp-reveal]', scope));
}

/** Full teardown (page lifecycle). */
export function destroyLampReveal() {
  cleanupFns.forEach((off) => off());
  cleanupFns.length = 0;
  registered = [];
  active = false;
  if (frame !== null) {
    window.cancelAnimationFrame(frame);
    frame = null;
  }
}
