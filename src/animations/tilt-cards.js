/**
 * Yankee Furniture — Painting-card tilt ("lift the frame off the wall")
 *
 * A quiet 3D lean for every painting card on the site: Salon wall works,
 * the home Salon hang, the Collections salon spots, signature art editions
 * and gallery art plates. The *frame* tilts in space (the wall label stays
 * put, like reading a label beside a canvas you are holding), with a faint
 * gallery-light sheen travelling across the moulding.
 *
 * Craft notes (gsap-performance): one quickTo per property, the card's
 * bounds cached on pointerenter and corrected for scroll — never measured
 * on every pointermove. Fine-pointer only, reduced-motion safe, and the
 * tilt fully releases on leave so clicks and keyboard focus never fight it.
 */

import { gsap } from './gsap-config.js';
import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';
import { on } from '@utils/dom.js';

const CARD_SELECTORS = [
  '.wsl-work',
  '.yhp__piece',
  '.wsl-hero__piece',
  '.hub2-salon__work',
  '.yfg-plate--art',
  '.yfh-edition--art',
  '.yw-next__card:has(.salon-frame)',
  '.yf-register__art-hang',
].join(', ');

const MAX_TILT = 7; // degrees — a held frame, not a funfair ride

/** Live tilt controllers keyed by card element. */
const controllers = new Map();
let observer = null;
let started = false;

function frameTargetFor(card) {
  return (
    card.querySelector('.wsl-work__frame-holder') ||
    card.querySelector('.yfh-edition__frame') ||
    card.querySelector('.salon-frame') ||
    card.querySelector('.yfg-plate__trigger--art') ||
    card
  );
}

function makeTilt(card) {
  const target = frameTargetFor(card);
  if (!target || target.dataset.yfTiltBound) return null;
  target.dataset.yfTiltBound = '1';

  card.classList.add('yf-tilt-card');
  target.classList.add('yf-tilt-target');

  // Gallery-light sheen, moved on the GPU (transform) rather than repainted.
  let glare = target.querySelector(':scope > .yf-tilt-glare');
  if (!glare) {
    glare = document.createElement('span');
    glare.className = 'yf-tilt-glare';
    glare.setAttribute('aria-hidden', 'true');
    target.appendChild(glare);
  }

  gsap.set(target, { transformPerspective: 1100 });
  const rotateX = gsap.quickTo(target, 'rotationX', { duration: 0.7, ease: 'power3.out' });
  const rotateY = gsap.quickTo(target, 'rotationY', { duration: 0.7, ease: 'power3.out' });
  const liftY = gsap.quickTo(target, 'y', { duration: 0.7, ease: 'power3.out' });
  const glareX = gsap.quickTo(glare, 'xPercent', { duration: 0.7, ease: 'power3.out' });
  const glareY = gsap.quickTo(glare, 'yPercent', { duration: 0.7, ease: 'power3.out' });
  const glareOpacity = gsap.quickTo(glare, 'opacity', { duration: 0.5, ease: 'power2.out' });

  let rect = null;
  let scrollXAtEnter = 0;
  let scrollYAtEnter = 0;
  let hovering = false;

  const cacheBounds = () => {
    // Map the pointer against the frame itself, not the whole card,
    // so the lean peaks when the cursor is at the frame's edges.
    rect = target.getBoundingClientRect();
    scrollXAtEnter = window.scrollX;
    scrollYAtEnter = window.scrollY;
    if (!rect.width || !rect.height) rect = null;
  };

  const offs = [
    on(card, 'pointerenter', (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (!hasFinePointer() || prefersReducedMotion()) return;
      hovering = true;
      cacheBounds();
      card.classList.add('is-tilting');
      liftY(-5);
      glareOpacity(0.55);
    }),
    on(card, 'pointermove', (event) => {
      if (!hovering || !rect) return;
      // Correct the cached bounds for any scrolling since pointerenter.
      const left = rect.left - (window.scrollX - scrollXAtEnter);
      const top = rect.top - (window.scrollY - scrollYAtEnter);
      const across = Math.min(1, Math.max(0, (event.clientX - left) / rect.width));
      const down = Math.min(1, Math.max(0, (event.clientY - top) / rect.height));
      rotateY((across - 0.5) * 2 * MAX_TILT);
      rotateX(-(down - 0.5) * 2 * MAX_TILT);
      // Sheen travels opposite the lean, like light staying still while
      // the frame turns under it.
      glareX((0.5 - across) * 36);
      glareY((0.5 - down) * 36);
    }),
    on(card, 'pointerleave', () => {
      hovering = false;
      card.classList.remove('is-tilting');
      rotateX(0);
      rotateY(0);
      liftY(0);
      glareX(0);
      glareY(0);
      glareOpacity(0);
    }),
    on(card, 'pointerdown', () => cacheBounds()),
  ];

  const controller = {
    card,
    target,
    destroy() {
      offs.forEach((off) => off());
      gsap.killTweensOf(target);
      gsap.killTweensOf(glare);
      gsap.set(target, { clearProps: 'transform,transformPerspective' });
      gsap.set(glare, { clearProps: 'all' });
      card.classList.remove('yf-tilt-card', 'is-tilting');
      target.classList.remove('yf-tilt-target');
      delete target.dataset.yfTiltBound;
      controllers.delete(card);
    },
  };
  controllers.set(card, controller);
  return controller;
}

function scanForCards(root) {
  if (!root || !root.querySelectorAll) return;
  const found = [];
  if (root.matches && root.matches(CARD_SELECTORS)) found.push(root);
  root.querySelectorAll(CARD_SELECTORS).forEach((card) => found.push(card));
  found.forEach((card) => {
    if (!controllers.has(card)) makeTilt(card);
  });
}

/**
 * Starts the persistent tilt service (once per session). Watches the body
 * so Barba navigations and filtered walls (Salon, Gallery) pick up new
 * painting cards automatically.
 * @returns {() => void} stop function
 */
export function initPaintingTilt() {
  if (started) return () => {};
  started = true;

  if (!hasFinePointer() || prefersReducedMotion()) {
    return () => {
      started = false;
    };
  }

  scanForCards(document.body);

  if (typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.removedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return;
          const gone =
            node.matches && node.matches(CARD_SELECTORS) ? [node] : node.querySelectorAll?.(CARD_SELECTORS) || [];
          Array.from(gone).forEach((card) => controllers.get(card)?.destroy());
        });
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) scanForCards(node);
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  return () => {
    started = false;
    if (observer) observer.disconnect();
    observer = null;
    Array.from(controllers.values()).forEach((c) => c.destroy());
  };
}
