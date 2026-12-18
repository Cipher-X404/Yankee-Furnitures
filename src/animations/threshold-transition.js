/**
 * Yankee Furniture — Threshold Transition (shared "enter the room" motion)
 * 02-collections.md S2: clicking a room tile lets its hairline expand to fill
 * the screen before navigating — entering an alcove, not loading a page.
 * Bound via [data-threshold-link] on internal anchors; skipped for reduced
 * motion, modified clicks, and non-navigation intents.
 */

import { gsap } from '@animations/gsap-config.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { on } from '@utils/dom.js';
import { prefersReducedMotion } from '@utils/device.js';

let overlayEl = null;

function ensureOverlay() {
  if (overlayEl) return overlayEl;
  overlayEl = document.createElement('div');
  overlayEl.className = 'yf-threshold-veil';
  overlayEl.setAttribute('aria-hidden', 'true');
  overlayEl.innerHTML = '<span class="yf-threshold-veil__line"></span>';
  document.body.appendChild(overlayEl);
  return overlayEl;
}

/**
 * Plays the threshold veil (hairline expands to fill), then navigates.
 * @param {string} href
 */
export function playThresholdTransition(href) {
  withMotionGuard(
    () => {
      const overlay = ensureOverlay();
      const line = overlay.querySelector('.yf-threshold-veil__line');
      gsap.killTweensOf([overlay, line]);
      gsap.set(overlay, { autoAlpha: 1 });
      gsap.set(line, { scaleX: 0, scaleY: 1 });

      gsap
        .timeline({
          onComplete: () => {
            try {
              sessionStorage.setItem('yf-threshold-pending', '1');
            } catch {
              /* storage unavailable — navigate without the arrival veil */
            }
            window.location.assign(href);
          },
        })
        .to(line, { scaleX: 1, duration: 0.35, ease: 'power3.inOut' })
        .to(overlay, { backgroundColor: '#0d0d0f', duration: 0.1 }, '-=0.05')
        .to(line, { scaleY: 480, duration: 0.45, ease: 'power3.in' }, '<');
    },
    () => {
      window.location.assign(href);
    }
  );
}

/**
 * Quick arrival reveal — the veil recedes as the new room opens (0.5s).
 * Only plays when arriving from a threshold transition (session flag set).
 */
export function revealFromThreshold() {
  if (prefersReducedMotion()) return;
  let pending = false;
  try {
    pending = sessionStorage.getItem('yf-threshold-pending') === '1';
    sessionStorage.removeItem('yf-threshold-pending');
  } catch {
    return;
  }
  if (!pending) return;
  const overlay = ensureOverlay();
  const line = overlay.querySelector('.yf-threshold-veil__line');
  gsap.killTweensOf([overlay, line]);
  gsap.set(overlay, { autoAlpha: 1, backgroundColor: '#0d0d0f' });
  gsap.set(line, { scaleX: 1, scaleY: 480 });
  gsap
    .timeline()
    .to(overlay, { autoAlpha: 0, duration: 0.5, ease: 'power2.out' })
    .set(overlay, { clearProps: 'backgroundColor' });
}

/**
 * Binds threshold navigation to all [data-threshold-link] anchors in scope.
 * @param {ParentNode} [scope=document]
 * @returns {() => void} Cleanup callback
 */
export function bindThresholdLinks(scope = document) {
  const links = Array.from(scope.querySelectorAll('a[data-threshold-link]'));
  const offs = links.map((link) =>
    on(link, 'click', (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        link.target === '_blank'
      ) {
        return;
      }
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      event.preventDefault();
      playThresholdTransition(href);
    })
  );
  return () => offs.forEach((off) => off());
}
