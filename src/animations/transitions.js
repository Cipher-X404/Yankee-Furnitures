/**
 * Yankee Furniture — Signature Page Transition (Seven-Panel Staggered Wipe)
 *
 * Seven deep-black vertical panels cover the screen sequentially from left to
 * right with a slight stagger; a thin copper accent line flashes briefly in
 * each gap between panels. The page content is swapped under full cover, then
 * the panels exit in alternating directions (even up, odd down), revealing the
 * new page — whose typography and imagery animate into position as the panels
 * lift away. ~1.5s total.
 *
 * Motion is GPU-friendly (transforms/opacity only), never waits for image
 * loads, and honors prefers-reduced-motion. A lightweight simple-fade fallback
 * covers narrow viewports.
 *
 * The overlay lives in <body> (outside the Barba container), so it marks and
 * reveals the page rather than being replaced with it.
 */

import { gsap } from './gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';

const PANEL_COUNT = 7;
const COVER_STAGGER = 0.045; // seconds between consecutive panels
const COVER_DURATION = 0.42; // per panel
const REVEAL_STAGGER = 0.06; // seconds between consecutive panels
const REVEAL_DURATION = 0.46; // per panel

let overlayEl = null;
let panels = [];
let accentLines = [];

/**
 * Reduced motion gets no animation at all; narrow viewports get a lightweight
 * fade rather than the full-screen pixel-work.
 */
export function isSimpleTransition() {
  if (typeof window === 'undefined') return true;
  if (prefersReducedMotion()) return true;
  return window.innerWidth <= 767;
}

/**
 * Reduced motion skips the whole sequence (content swaps instantly).
 */
export function shouldSkipTransition() {
  if (typeof window === 'undefined') return true;
  return prefersReducedMotion();
}

function ensureOverlay() {
  if (overlayEl && overlayEl.isConnected) return overlayEl;

  const overlay = document.createElement('div');
  overlay.className = 'yf-wipe';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('data-component', 'wipe');
  overlay.hidden = true;

  const simpleBg = document.createElement('div');
  simpleBg.className = 'yf-wipe__simple-bg';
  simpleBg.setAttribute('aria-hidden', 'true');
  overlay.appendChild(simpleBg);

  panels = [];
  accentLines = [];

  for (let i = 0; i < PANEL_COUNT; i++) {
    const panel = document.createElement('div');
    panel.className = 'yf-wipe__panel';
    panel.style.left = `${(i * 100) / PANEL_COUNT}%`;
    panel.style.width = `${100 / PANEL_COUNT}%`;
    overlay.appendChild(panel);
    panels.push(panel);
  }

  for (let i = 0; i < PANEL_COUNT - 1; i++) {
    const line = document.createElement('div');
    line.className = 'yf-wipe__accent';
    line.style.left = `${((i + 1) * 100) / PANEL_COUNT}%`;
    overlay.appendChild(line);
    accentLines.push(line);
  }

  document.body.appendChild(overlay);
  overlayEl = overlay;
  return overlay;
}

function setInitialState() {
  const overlay = ensureOverlay();
  const simpleBg = overlay.querySelector('.yf-wipe__simple-bg');
  overlay.hidden = false;
  overlay.style.pointerEvents = 'auto';
  gsap.set(overlay, { autoAlpha: 1 });
  if (simpleBg) gsap.set(simpleBg, { autoAlpha: 0 });
  gsap.set(panels, { xPercent: -102, yPercent: 0, autoAlpha: 1 });
  gsap.set(accentLines, { autoAlpha: 0, scaleY: 0 });
}

/**
 * Cover — panels slide in left → right with a small stagger and accent lines.
 * Total ≈ 0.65s. Resolves when the screen is fully covered.
 * @returns {Promise<void>}
 */
export function playCover() {
  const overlay = ensureOverlay();
  setInitialState();

  const tl = gsap.timeline();

  panels.forEach((panel, i) => {
    tl.to(panel, {
      xPercent: 0,
      duration: COVER_DURATION,
      ease: 'power3.inOut',
    }, i * COVER_STAGGER);
  });

  accentLines.forEach((line, i) => {
    const t = (i + 1) * COVER_STAGGER + 0.14;
    tl.to(line, {
      autoAlpha: 1,
      scaleY: 1,
      duration: 0.13,
      ease: 'power2.out',
    }, t).to(line, {
      autoAlpha: 0,
      scaleY: 0.12,
      duration: 0.24,
      ease: 'power2.in',
    }, t + 0.18);
  });

  return tl.then(() => {
    gsap.set(accentLines, { autoAlpha: 0 });
  });
}

/**
 * Reveal — panels exit staggered, alternating directions (even up, odd down).
 * Total ≈ 0.85s. Resolves once the screen is fully revealed.
 * @returns {Promise<void>}
 */
export function playReveal() {
  const overlay = ensureOverlay();

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(overlay, { autoAlpha: 0 });
      overlay.style.pointerEvents = 'none';
      overlay.hidden = true;
      gsap.set(panels, { clearProps: 'transform,opacity' });
      gsap.set(accentLines, { clearProps: 'transform,opacity' });
    },
  });

  tl.to(accentLines, { autoAlpha: 0, scaleY: 0, duration: 0.12, ease: 'power2.out' }, 0);

  panels.forEach((panel, i) => {
    const evenUp = i % 2 === 0;
    tl.to(panel, {
      yPercent: evenUp ? -104 : 104,
      duration: REVEAL_DURATION,
      ease: 'power4.inOut',
    }, i * REVEAL_STAGGER);
  });

  return tl.then(() => {});
}

/**
 * Typography/imagery entrance for the incoming page — sections rise into
 * position as the reveal lifts. Never gated on image loads (it animates the
 * DOM structure and containers only).
 * @param {Element} scope — the #main-content container of the incoming page
 * @returns {gsap.core.Timeline | null}
 */
export function playEntrance(scope) {
  if (!scope || isSimpleTransition() || typeof scope.querySelectorAll !== 'function') {
    return null;
  }

  const isReduced = prefersReducedMotion();
  if (isReduced) return null;

  const sections = Array.from(scope.children).slice(0, 8);
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.fromTo(scope, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0);

  if (sections.length) {
    tl.fromTo(
      sections,
      { y: 26, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.62, stagger: 0.055 },
      0.1,
    );
  }

  return tl;
}

/**
 * Lightweight fallback for narrow viewports — a single fade rather than the
 * pixel-work. Total ≈ 0.55s.
 * @returns {Promise<void>}
 */
export function playSimpleWipe() {
  const overlay = ensureOverlay();
  const simpleBg = overlay.querySelector('.yf-wipe__simple-bg');
  overlay.hidden = false;
  overlay.style.pointerEvents = 'auto';
  gsap.set(panels, { xPercent: -102, yPercent: 0, autoAlpha: 0 });
  gsap.set(accentLines, { autoAlpha: 0, scaleY: 0 });
  gsap.set(simpleBg, { autoAlpha: 0 });

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(simpleBg, { autoAlpha: 0 });
      overlay.style.pointerEvents = 'none';
      overlay.hidden = true;
      gsap.set(panels, { clearProps: 'transform,opacity' });
      gsap.set(accentLines, { clearProps: 'transform,opacity' });
    },
  });

  tl.to(simpleBg, { autoAlpha: 1, duration: 0.22, ease: 'power1.out' }, 0)
    .to(simpleBg, { autoAlpha: 0, duration: 0.28, ease: 'power1.in' }, 0.3);

  return tl.then(() => {});
}

/**
 * Run the reveal + entrance for an incoming page. Used by the Barba hooks.
 * @param {Element} scope — the #main-content container of the incoming page
 * @returns {Promise<void>}
 */
export function playRevealAndEntrance(scope) {
  if (shouldSkipTransition()) return Promise.resolve();

  if (isSimpleTransition()) {
    return playSimpleWipe();
  }

  const reveal = playReveal();
  const entrance = playEntrance(scope);

  return Promise.all([
    reveal,
    entrance ? entrance.then(() => {}) : Promise.resolve(),
  ]).then(() => {});
}

/**
 * Fully reset the overlay (defensive — used after errors).
 */
export function resetWipe() {
  const overlay = ensureOverlay();
  gsap.killTweensOf([panels, accentLines, overlay]);
  gsap.set(overlay, { autoAlpha: 0 });
  overlay.style.pointerEvents = 'none';
  overlay.hidden = true;
  gsap.set(panels, { clearProps: 'transform,opacity' });
  gsap.set(accentLines, { clearProps: 'transform,opacity' });
}
