/**
 * Yankee Furniture — Living Room S1–S2 (03-living-room.md)
 * S1 Threshold: intro + full-bleed vignette with mask expansion on scroll (§3.9).
 * S2 The Protagonist: the hero sofa, scroll-controlled close-up (AirPods-style).
 * Desktop: one pinned image zooming through detail stops with crossfading labels.
 * Mobile: swipeable 3-frame detail strip (no pin, no scroll-jacking).
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { mountThreshold } from '@components/shared/threshold.js';

const VIGNETTE =
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2000&q=80';
const VIGNETTE_ALT = 'Yankee living room vignette with velvet sofa and brass side table';

/**
 * Mounts S1 (threshold + expanding vignette) and S2 (the protagonist).
 * @param {HTMLElement} parent
 * @param {import('@data/pieces.js').PICES[0]} heroPiece
 * @returns {() => void} Cleanup callback
 */
export function initProtagonist(parent, heroPiece) {
  /* ---------- S1 — threshold + vignette ---------- */
  mountThreshold(parent, {
    eyebrow: '02.01 · LIVING ROOM · THE LIVING ALCOVE',
    headline: 'Sit down. Stay a while.',
    body:
      'Sofas, seating and tables for slow mornings and unhurried evenings — tailored ' +
      'upholstery, warm brushed brass, and proportions that invite you in.',
    label: 'The Living Alcove',
  });

  const vignetteFrame = createElement('div', { class: 'yf-vignette__frame' }, [
    createElement('img', {
      src: VIGNETTE,
      srcset: unsplashSrcset(VIGNETTE),
      sizes: '100vw',
      alt: VIGNETTE_ALT,
      class: 'yf-vignette__img',
      decoding: 'async',
    }),
    createElement('div', { class: 'yf-vignette__scrim', 'aria-hidden': 'true' }),
  ]);
  const vignette = createElement(
    'section',
    { class: 'yf-vignette', 'data-cursor-mode': 'spotlight', 'aria-label': 'The room' },
    [vignetteFrame]
  );
  parent.appendChild(vignette);

  /* ---------- S2 — the protagonist ---------- */
  const provenanceLine = `MAKER: ${heroPiece.provenance.maker} · MATERIAL: ${heroPiece.provenance.material} · YEAR: ${heroPiece.provenance.year}`;

  // Desktop stage: one image, zoom + focal shift, labels crossfade
  const stageImg = createElement('img', {
    src: heroPiece.image,
    srcset: unsplashSrcset(heroPiece.image),
    sizes: '100vw',
    alt: heroPiece.imageAlt,
    class: 'yf-protagonist__img',
    loading: 'lazy',
    decoding: 'async',
  });
  const labelEls = heroPiece.details.map((detail, index) =>
    createElement(
      'span',
      {
        class: `yf-protagonist__label${index === 0 ? ' is-first' : ''}`,
        'data-stop': String(index),
      },
      [detail.label]
    )
  );
  const stage = createElement('div', { class: 'yf-protagonist__stage' }, [
    stageImg,
    createElement('div', { class: 'yf-protagonist__labels' }, labelEls),
    createElement('div', { class: 'yf-protagonist__scrim', 'aria-hidden': 'true' }),
  ]);

  // Mobile strip: 3 crop frames + captions (no pin)
  const strip = createElement(
    'div',
    {
      class: 'yf-protagonist__strip',
      role: 'group',
      'aria-roledescription': 'carousel',
      'aria-label': `${heroPiece.name} details`,
    },
    heroPiece.details.map((detail) =>
      createElement('figure', { class: 'yf-protagonist__frame' }, [
        createElement('div', { class: 'yf-protagonist__frame-media' }, [
          createElement('img', {
            src: heroPiece.image,
            srcset: unsplashSrcset(heroPiece.image),
            sizes: '100vw',
            alt: `${heroPiece.name} — ${detail.label.toLowerCase()}`,
            class: 'yf-protagonist__frame-img',
            style: `object-position: ${detail.focus}; transform: scale(${detail.scale});`,
            loading: 'lazy',
            decoding: 'async',
          }),
        ]),
        createElement('figcaption', { class: 'yf-protagonist__frame-cap' }, [detail.label]),
      ])
    )
  );

  const enquiryHref = buildEnquiryHref({
    intent: 'piece',
    about: heroPiece.name,
    from: 'living-room',
  });

  const info = createElement('div', { class: 'yf-protagonist__info' }, [
    createElement('p', { class: 'yf-eyebrow' }, ['THE PROTAGONIST']),
    createElement('h2', { class: 'yf-protagonist__name' }, [heroPiece.name]),
    createElement('p', { class: 'yf-protagonist__provenance yf-eyebrow' }, [provenanceLine]),
    createElement('p', { class: 'yf-protagonist__story' }, [heroPiece.story]),
    createElement(
      'a',
      {
        href: resolveRoute(enquiryHref),
        class: 'yf-protagonist__link',
        'data-cursor-magnetic': 'true',
      },
      ['Enquire about this piece →']
    ),
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-protagonist', 'aria-label': 'The protagonist' },
    [
      createElement('div', { class: 'yf-protagonist__layout container-shell' }, [
        createElement('div', { class: 'yf-protagonist__media' }, [stage, strip]),
        info,
      ]),
    ]
  );
  parent.appendChild(section);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      // S1 vignette: mask expansion scrubbed on scroll (§3.9)
      gsap.set(vignetteFrame, { clipPath: 'inset(12% 16%)' });
      gsap.to(vignetteFrame, {
        clipPath: 'inset(0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: vignette, start: 'top 85%', end: 'top 20%', scrub: 1.2 },
      });

      // S2 desktop pin: zoom through detail stops (one pinned moment on the page)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 64rem)', () => {
        const stops = heroPiece.details;
        gsap.set(stageImg, {
          scale: 1,
          objectPosition: '50% 50%',
          transformOrigin: 'center center',
        });
        gsap.set(labelEls, { autoAlpha: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=150%',
            pin: true,
            scrub: 1.2,
            anticipatePin: 1,
          },
        });

        stops.forEach((stop, index) => {
          const at = index / (stops.length + 0.35);
          tl.to(
            stageImg,
            { scale: stop.scale, objectPosition: stop.focus, duration: 0.55, ease: 'none' },
            at
          );
          tl.to(labelEls[index], { autoAlpha: 1, duration: 0.18 }, at + 0.06);
          if (index > 0) {
            tl.to(labelEls[index - 1], { autoAlpha: 0, duration: 0.15 }, at + 0.04);
          }
        });

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      // S2 info block reveal
      gsap.from(info.children, {
        autoAlpha: 0,
        y: 24,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: section, start: 'top 65%', once: true },
      });

      initMagneticTargets(section);
    },
    () => {}
  );

  return () => {};
}
