/**
 * Yankee Furniture — Hero Multi-Image Cursor Trail Effect
 *
 * Fine-pointer desktop only. Spawns a rotating trail of distinct furniture &
 * interior plates behind the cursor as the visitor moves across the hero stage.
 * Uses a pre-allocated DOM pool of 10 unique images so zero nodes are created
 * per frame and every consecutive card is guaranteed to be a different image.
 */

import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';
import { createElement, on } from '@utils/dom.js';
import { gsap } from '@animations/gsap-config.js';

const TRAIL_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80',
    alt: 'Warm living room sofa vignette',
  },
  {
    src: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
    alt: 'Deep emerald velvet sofa',
  },
  {
    src: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=600&q=80',
    alt: 'Solid oak dining table setting',
  },
  {
    src: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=600&q=80',
    alt: 'Sculptural lounge chair in warm light',
  },
  {
    src: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80',
    alt: 'Architectural pendant lamp glow',
  },
  {
    src: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=600&q=80',
    alt: 'Honed stone low coffee table',
  },
  {
    src: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=600&q=80',
    alt: 'Curved upholstered armchair',
  },
  {
    src: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=600&q=80',
    alt: 'Minimal stoneware vessel trio',
  },
  {
    src: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=600&q=80',
    alt: 'Full-grain saddle leather sofa',
  },
  {
    src: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80',
    alt: 'Yankee showroom interior at dusk',
  },
];

const SPAWN_DISTANCE = 92; // px traveled before spawning the next image plate

/**
 * Initializes the multi-image cursor trail inside the homepage hero pin container.
 * @param {HTMLElement | null} heroEl
 * @returns {() => void} Cleanup callback
 */
export function initHeroImageTrail(heroEl) {
  if (!heroEl || !hasFinePointer() || prefersReducedMotion()) {
    return () => {};
  }

  const pinEl = heroEl.querySelector('.yf-hero__pin');
  const scenesWrap = heroEl.querySelector('.yf-hero__scenes');
  if (!pinEl) return () => {};

  const layer = createElement('div', {
    class: 'yf-hero-trail',
    'aria-hidden': 'true',
  });

  // Insert behind the hero typography so headlines & CTAs remain crisp and unobstructed
  if (scenesWrap) {
    pinEl.insertBefore(layer, scenesWrap);
  } else {
    pinEl.appendChild(layer);
  }

  // Pre-allocate pool of distinct image cards
  const cards = TRAIL_IMAGES.map((item) => {
    const img = createElement('img', {
      src: item.src,
      alt: '',
      class: 'yf-hero-trail__img',
      loading: 'eager',
      decoding: 'async',
    });
    const card = createElement('div', { class: 'yf-hero-trail__card' }, [img]);
    layer.appendChild(card);
    return card;
  });

  let imgIdx = 0;
  let zCounter = 1;
  let hasLast = false;
  let lastX = 0;
  let lastY = 0;
  let lastClientX = 0;
  let lastClientY = 0;

  const spawnCard = (x, y, vx, vy) => {
    const card = cards[imgIdx];
    imgIdx = (imgIdx + 1) % cards.length;
    zCounter += 1;

    const rotation = gsap.utils.clamp(-14, 14, vx * 0.16 + gsap.utils.random(-5, 5));
    const driftX = gsap.utils.clamp(-42, 42, vx * 0.55);
    const driftY = gsap.utils.clamp(-36, 36, vy * 0.45) - 10;

    gsap.killTweensOf(card);
    gsap.set(card, {
      x,
      y,
      xPercent: -50,
      yPercent: -50,
      scale: 0.72,
      rotation: rotation * 0.5,
      opacity: 0,
      zIndex: zCounter,
    });

    gsap
      .timeline()
      .to(card, {
        opacity: 1,
        scale: 1,
        rotation,
        duration: 0.34,
        ease: 'power3.out',
      })
      .to(
        card,
        {
          x: x + driftX,
          y: y + driftY,
          scale: 0.88,
          opacity: 0,
          rotation: rotation + gsap.utils.random(-4, 4),
          duration: 0.85,
          ease: 'power2.in',
        },
        0.42
      );
  };

  const offMove = on(pinEl, 'pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    // Skip spawning directly over interactive CTAs so buttons feel ultra-clean
    if (event.target.closest?.('a, button')) return;

    const rect = pinEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (!hasLast) {
      hasLast = true;
      lastX = x;
      lastY = y;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      spawnCard(x, y, 0, 0);
      return;
    }

    const dx = x - lastX;
    const dy = y - lastY;
    const dist = Math.hypot(dx, dy);

    if (dist >= SPAWN_DISTANCE) {
      const vx = event.clientX - lastClientX;
      const vy = event.clientY - lastClientY;
      spawnCard(x, y, vx, vy);
      lastX = x;
      lastY = y;
    }

    lastClientX = event.clientX;
    lastClientY = event.clientY;
  });

  const offLeave = on(pinEl, 'pointerleave', () => {
    hasLast = false;
  });

  return () => {
    offMove();
    offLeave();
    cards.forEach((card) => gsap.killTweensOf(card));
    layer.remove();
  };
}
