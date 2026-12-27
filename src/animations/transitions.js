/**
 * Yankee Furniture — Continuous Page Transition (WebGL Liquid Distortion)
 *
 * Orchestrates a seamless WebGL displacement melt between pages so visitors
 * experience one continuous living website rather than separate HTML pages
 * cut behind black curtains:
 *   1. Cover  — the liquid shader swells outward from the clicked link,
 *               capturing and liquefying the outgoing view with organic FBM
 *               displacement, subtle chromatic refraction, and liquid silver
 *               meniscus sheen.
 *   2. Hold   — the molten silver surface flows continuously while
 *               Barba swaps the DOM, resets scroll, and mounts the next page.
 *   3. Reveal — the incoming view's texture unwinds out of the liquid swirl
 *               and dissolves smoothly into the live interactive page with
 *               gentle GPU settlement (zero opacity-0 flash or pop).
 *
 * Falls back gracefully to a smooth gunmetal-silver veil fade when WebGL is
 * unavailable, and skips animation completely for prefers-reduced-motion.
 */

import { gsap } from './gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import {
  captureIncoming,
  captureOutgoing,
  isWebGLAvailable,
  resetLiquidRenderer,
  resetTransitionOrigin,
  runLiquidCover,
  runLiquidReveal,
  setTransitionDirection,
  setTransitionOrigin,
  warmLiquidShader,
} from './liquid-distortion.js';

const COVER_DURATION_MS = 580;
const REVEAL_DURATION_MS = 740;
const COVER_DURATION_MOBILE_MS = 460;
const REVEAL_DURATION_MOBILE_MS = 560;

let fallbackEl = null;
let lastClickOrigin = { x: 0.5, y: 0.72, px: 0, py: 0, set: false };
let activeCoverUsesFallback = false;

/**
 * Reduced motion skips animation completely (instant swap).
 */
export function shouldSkipTransition() {
  if (typeof window === 'undefined') return true;
  return prefersReducedMotion();
}

/**
 * Kept for backwards compatibility with any caller checking reduced/narrow mode.
 */
export function isSimpleTransition() {
  if (typeof window === 'undefined') return true;
  return prefersReducedMotion();
}

/**
 * Pre-compiles the WebGL liquid shader during idle time so the first click
 * transitions smoothly with zero compilation hitch.
 */
export function warmTransitionEngine() {
  if (shouldSkipTransition()) return;
  warmLiquidShader();
}

/**
 * Records the viewport coordinates of the visitor's click so the liquid wave
 * originates directly from the link, button, or card they interacted with.
 * @param {number} clientX
 * @param {number} clientY
 */
export function recordTransitionClickOrigin(clientX, clientY) {
  if (typeof window === 'undefined') return;
  const w = Math.max(1, window.innerWidth || 1);
  const h = Math.max(1, window.innerHeight || 1);
  lastClickOrigin = {
    x: Math.min(1, Math.max(0, clientX / w)),
    y: Math.min(1, Math.max(0, clientY / h)),
    px: clientX,
    py: clientY,
    set: true,
  };
  setTransitionOrigin(clientX, clientY);
}

/**
 * Configures origin & flow direction before a transition begins.
 * @param {{ isHistory?: boolean }} [options]
 */
export function prepareTransition({ isHistory = false } = {}) {
  if (isHistory || !lastClickOrigin.set) {
    resetTransitionOrigin(isHistory);
    lastClickOrigin.x = 0.5;
    lastClickOrigin.y = isHistory ? 0.28 : 0.72;
  } else {
    setTransitionOrigin(lastClickOrigin.px, lastClickOrigin.py);
    setTransitionDirection(1);
  }
  // Reset one-shot click origin so browser back/forward uses center flow next time
  lastClickOrigin.set = false;
}

function ensureFallback() {
  if (fallbackEl && fallbackEl.isConnected) return fallbackEl;
  const el = document.createElement('div');
  el.className = 'yf-liquid-fallback';
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('data-component', 'liquid-fallback');
  el.hidden = true;
  document.body.appendChild(el);
  fallbackEl = el;
  return el;
}

function hideFallback() {
  if (!fallbackEl) return;
  gsap.killTweensOf(fallbackEl);
  gsap.set(fallbackEl, { autoAlpha: 0 });
  fallbackEl.style.pointerEvents = 'none';
  fallbackEl.hidden = true;
}

function playFallbackCover() {
  const el = ensureFallback();
  el.style.setProperty('--yf-origin-x', `${(lastClickOrigin.x * 100).toFixed(1)}%`);
  el.style.setProperty('--yf-origin-y', `${(lastClickOrigin.y * 100).toFixed(1)}%`);
  el.hidden = false;
  el.style.pointerEvents = 'auto';
  gsap.killTweensOf(el);
  return gsap.fromTo(
    el,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.34, ease: 'power2.inOut' },
  ).then(() => {});
}

function playFallbackReveal() {
  const el = ensureFallback();
  gsap.killTweensOf(el);
  return gsap.to(el, {
    autoAlpha: 0,
    duration: 0.44,
    ease: 'power2.out',
    onComplete: hideFallback,
  }).then(() => {});
}

function getTransitionDurations() {
  const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 767;
  return {
    cover: isNarrow ? COVER_DURATION_MOBILE_MS : COVER_DURATION_MS,
    reveal: isNarrow ? REVEAL_DURATION_MOBILE_MS : REVEAL_DURATION_MS,
  };
}

/**
 * Outgoing phase — captures the outgoing viewport (menu overlay if open, else
 * active <main> container) and melts it smoothly into the living WebGL liquid.
 * @param {Element | null} [outgoingScope]
 * @returns {Promise<void>}
 */
export function playCover(outgoingScope = null) {
  if (shouldSkipTransition()) return Promise.resolve();

  const mainScope = outgoingScope && outgoingScope.isConnected
    ? outgoingScope
    : document.querySelector('[data-barba="container"]');
  const { cover } = getTransitionDurations();

  // Gentle GPU sink/drift of the live outgoing container underneath the melting wave
  if (mainScope && !mainScope.matches('[data-component="fullscreen-navigation"]')) {
    mainScope.classList.add('is-transitioning');
    gsap.killTweensOf(mainScope);
    gsap.to(mainScope, {
      scale: 1.032,
      y: -14,
      duration: cover / 1000,
      ease: 'power2.in',
      overwrite: 'auto',
    });
  }

  if (isWebGLAvailable()) {
    try {
      activeCoverUsesFallback = false;
      captureOutgoing(mainScope);
      return runLiquidCover({ duration: cover });
    } catch (error) {
      console.warn('[transitions] WebGL cover failed, using fallback:', error);
    }
  }

  activeCoverUsesFallback = true;
  return playFallbackCover();
}

/**
 * Subtle GPU settle for the live incoming container as the liquid dissolves.
 * Keeps opacity at 1 so there is never a dark flash underneath the shader.
 * @param {Element | null} scope
 */
export function playEntrance(scope) {
  if (!scope || shouldSkipTransition()) return null;

  scope.classList.add('is-transitioning');
  gsap.killTweensOf(scope);
  const { reveal } = getTransitionDurations();

  return gsap.fromTo(
    scope,
    { scale: 1.024, y: 12 },
    {
      scale: 1,
      y: 0,
      duration: (reveal / 1000) * 0.96,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(scope, { clearProps: 'transform,opacity' });
        scope.classList.remove('is-transitioning');
      },
    },
  );
}

/**
 * Incoming phase — snapshots the freshly mounted incoming viewport into
 * `uToTex` and unwinds the molten liquid smoothly into the live DOM.
 * @param {Element | null} scope — the incoming #main-content container
 * @returns {Promise<void>}
 */
export function playRevealAndEntrance(scope) {
  if (shouldSkipTransition()) return Promise.resolve();

  const { reveal } = getTransitionDurations();
  const entrance = playEntrance(scope);

  if (!activeCoverUsesFallback && isWebGLAvailable()) {
    try {
      captureIncoming(scope);
      const revealDone = runLiquidReveal({ duration: reveal });
      return Promise.all([
        revealDone,
        entrance ? entrance.then(() => {}) : Promise.resolve(),
      ]).then(() => {});
    } catch (error) {
      console.warn('[transitions] WebGL reveal failed, using fallback:', error);
    }
  }

  return Promise.all([
    playFallbackReveal(),
    entrance ? entrance.then(() => {}) : Promise.resolve(),
  ]).then(() => {});
}

/**
 * Legacy helper alias retained for external imports.
 */
export function playReveal() {
  return playRevealAndEntrance(null);
}

/**
 * Legacy helper alias retained for external imports.
 */
export function playSimpleWipe() {
  return playFallbackCover().then(() => playFallbackReveal());
}

/**
 * Fully resets both WebGL and fallback transition layers (defensive cleanup).
 */
export function resetWipe() {
  activeCoverUsesFallback = false;
  resetLiquidRenderer();
  hideFallback();
  document.querySelectorAll('[data-barba="container"].is-transitioning').forEach((el) => {
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: 'transform,opacity' });
    el.classList.remove('is-transitioning');
  });
}
