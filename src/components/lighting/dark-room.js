/**
 * Yankee Furniture — Lighting S1–S2 (06-lighting.md)
 * S1 Threshold: the visitor is handed the lamp — a dark vignette revealed by
 * the lamp mask (desktop) or a drifting ambient glow (touch). Hint: MOVE THE LIGHT.
 * S2 The Dark Room: five fixtures in near-darkness ignite as the glow reaches
 * them — and stay lit. Counter tracks progress; all five lit reveals a final line.
 * Reduced motion: everything fully lit from the start.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { enableLampReveal } from './lamp.js';
import { piecesByRoom } from '@data/pieces.js';

const VIGNETTE =
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=80';
const VIGNETTE_ALT = 'A room at dusk, barely visible — waiting for the lamp';

/**
 * Mounts S1 (threshold + dark vignette) and S2 (the ignition wall).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initDarkRoom(parent) {
  const fixtures = piecesByRoom('lighting');

  /* ---------- S1 ---------- */
  const hint = createElement('p', { class: 'yf-darkroom__hint', 'aria-hidden': 'true' }, [
    hasFinePointer() ? 'MOVE THE LIGHT' : 'SCROLL TO DIM THE ROOMS',
  ]);

  mountThreshold(parent, {
    eyebrow: '02.04 · LIGHTING · THE LIGHT ROOMS',
    headline: 'The room after dark.',
    body:
      'Light is the last thing you notice and the first thing you feel. Pendants, chandeliers, ' +
      'floor and table lamps — pieces that shape a room twice: once by day, once by lamplight.',
    extra: hint,
    label: 'The Light Rooms',
  });

  const vignetteFrame = createElement(
    'div',
    { class: 'yf-vignette__frame yf-darkroom__frame', 'data-lamp-reveal': 'true' },
    [
      createElement('img', {
        src: VIGNETTE,
        srcset: unsplashSrcset(VIGNETTE),
        sizes: '100vw',
        alt: VIGNETTE_ALT,
        class: 'yf-vignette__img',
        decoding: 'async',
      }),
      createElement('div', { class: 'yf-darkroom__drift', 'aria-hidden': 'true' }),
    ]
  );
  const vignette = createElement(
    'section',
    { class: 'yf-vignette yf-darkroom', 'data-cursor-mode': 'spotlight', 'aria-label': 'At dusk' },
    [vignetteFrame]
  );
  parent.appendChild(vignette);

  /* ---------- S2 — the dark room ---------- */
  const counter = createElement('p', { class: 'yf-darkroom__counter yf-eyebrow' }, [
    '00 / 05 LIT',
  ]);

  const finalLine = createElement('p', { class: 'yf-darkroom__final' }, [
    'Five ways to change a room.',
  ]);

  let litCount = 0;
  const tileEls = fixtures.map((fixture, index) => {
    const label = `${fixture.name.replace('The ', '').toUpperCase()} · ${fixture.material} · ${fixture.kelvin}`;
    const tile = createElement(
      'button',
      {
        type: 'button',
        class: 'yf-fixture',
        'data-fixture': fixture.id,
        'aria-label': `${fixture.name} — light the fixture`,
      },
      [
        createElement('img', {
          src: fixture.image,
          srcset: unsplashSrcset(fixture.image),
          sizes: '(min-width: 64rem) 50vw, 100vw',
          alt: fixture.imageAlt,
          class: 'yf-fixture__img',
          loading: 'lazy',
          decoding: 'async',
        }),
        createElement('span', { class: 'yf-fixture__label' }, [label]),
      ]
    );

    const ignite = () => {
      if (tile.classList.contains('is-lit')) return;
      tile.classList.add('is-lit');
      litCount += 1;
      counter.textContent = `${String(litCount).padStart(2, '0')} / 05 LIT`;
      if (litCount >= fixtures.length) {
        finalLine.classList.add('is-revealed');
      }
    };

    tile.addEventListener('click', ignite);
    tile.addEventListener('focus', ignite);
    tile._ignite = ignite;
    tile._index = index;
    return tile;
  });

  const wall = createElement('div', { class: 'yf-darkroom__wall' }, tileEls);

  const wallSection = createElement(
    'section',
    { class: 'yf-room yf-darkroom__section', 'aria-label': 'The dark room — five fixtures' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE DARK ROOM · FIVE FIXTURES']),
        counter,
        wall,
        finalLine,
      ]),
    ]
  );
  parent.appendChild(wallSection);

  /* ---------- Ignition wiring ---------- */
  const offs = [];

  if (hasFinePointer() && !prefersReducedMotion()) {
    // Pointer glow ignites fixtures it crosses
    const onMove = (event) => {
      tileEls.forEach((tile) => {
        if (tile.classList.contains('is-lit')) return;
        const rect = tile.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const distance = Math.hypot(event.clientX - cx, event.clientY - cy);
        if (distance < Math.max(rect.width, rect.height) * 0.75) {
          tile._ignite();
        }
      });
    };
    offs.push(on(window, 'pointermove', onMove, { passive: true }));
  }

  // Scroll ignition (keyboard, touch, mouse scroll-past) — never blocks content
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const tile = tileEls.find((el) => el === entry.target);
          tile?._ignite();
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  tileEls.forEach((tile) => observer.observe(tile));
  offs.push(() => observer.disconnect());

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      enableLampReveal([vignetteFrame]);
      gsap.from(finalLine, {
        autoAlpha: 0,
        y: 18,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: finalLine, start: 'top 88%', once: true },
      });
    },
    () => {
      // Reduced motion: the room is fully lit from the start
      vignetteFrame.classList.add('yf-lamp-reveal--static');
      tileEls.forEach((tile) => tile._ignite());
    }
  );

  return () => {
    offs.forEach((off) => off());
  };
}
