/**
 * Yankee Furniture — Dining S1–S2 (04-dining.md)
 * S1 Threshold: intro + gathering vignette (mask expansion).
 * S2 The Table: the table extends as you scroll (6 → 8 → 10 seats).
 * Desktop: pinned scaleX extension with crossfading seat-count labels.
 * Mobile: swipeable 3-frame strip (no pin).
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
  'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=2000&q=80';
const VIGNETTE_ALT = 'Yankee dining room with long timber table and pendant lights';

/**
 * Mounts S1 (threshold + vignette) and S2 (the extending table).
 * @param {HTMLElement} parent
 * @param {object} heroPiece — the Gathering Table record
 * @returns {() => void} Cleanup callback
 */
export function initDiningTable(parent, heroPiece) {
  /* ---------- S1 ---------- */
  mountThreshold(parent, {
    eyebrow: '02.02 · DINING · THE GATHERING TABLE',
    headline: 'Gather around.',
    body:
      'Tables, chairs and sideboards for the meals that become memories — solid timber, ' +
      'honest joinery, and room for everyone who matters.',
    label: 'The Gathering Table',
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
    { class: 'yf-vignette', 'data-cursor-mode': 'spotlight', 'aria-label': 'The room set' },
    [vignetteFrame]
  );
  parent.appendChild(vignette);

  /* ---------- S2 ---------- */
  const provenanceLine = `MAKER: ${heroPiece.provenance.maker} · MATERIAL: ${heroPiece.provenance.material} · YEAR: ${heroPiece.provenance.year}`;

  const stageImg = createElement('img', {
    src: heroPiece.image,
    srcset: unsplashSrcset(heroPiece.image),
    sizes: '100vw',
    alt: heroPiece.imageAlt,
    class: 'yf-protagonist__img yf-table__img',
    loading: 'lazy',
    decoding: 'async',
  });
  const labelEls = heroPiece.details.map((detail, index) =>
    createElement(
      'span',
      { class: `yf-protagonist__label${index === 0 ? ' is-first' : ''}` },
      [detail.label]
    )
  );
  const stage = createElement('div', { class: 'yf-protagonist__stage yf-table__stage' }, [
    stageImg,
    createElement('div', { class: 'yf-protagonist__labels' }, labelEls),
    createElement('div', { class: 'yf-protagonist__scrim', 'aria-hidden': 'true' }),
  ]);

  const strip = createElement(
    'div',
    {
      class: 'yf-protagonist__strip',
      role: 'group',
      'aria-roledescription': 'carousel',
      'aria-label': `${heroPiece.name} sizes`,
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
            style: `object-position: ${detail.focus}; transform: scaleX(${detail.scale});`,
            loading: 'lazy',
            decoding: 'async',
          }),
        ]),
        createElement('figcaption', { class: 'yf-protagonist__frame-cap' }, [detail.label]),
      ])
    )
  );

  const info = createElement('div', { class: 'yf-protagonist__info' }, [
    createElement('p', { class: 'yf-eyebrow' }, ['THE PROTAGONIST']),
    createElement('h2', { class: 'yf-protagonist__name' }, [heroPiece.name]),
    createElement('p', { class: 'yf-protagonist__provenance yf-eyebrow' }, [provenanceLine]),
    createElement('p', { class: 'yf-protagonist__story' }, [heroPiece.story]),
    createElement(
      'a',
      {
        href: resolveRoute(
          buildEnquiryHref({ intent: 'piece', about: heroPiece.name, from: 'dining' })
        ),
        class: 'yf-protagonist__link',
        'data-cursor-magnetic': 'true',
      },
      ['Enquire about this piece →']
    ),
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-protagonist yf-table', 'aria-label': 'The table' },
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
      gsap.set(vignetteFrame, { clipPath: 'inset(12% 16%)' });
      gsap.to(vignetteFrame, {
        clipPath: 'inset(0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: vignette, start: 'top 85%', end: 'top 20%', scrub: 1.2 },
      });

      // Desktop: the table extends as you scroll
      const mm = gsap.matchMedia();
      mm.add('(min-width: 64rem)', () => {
        const stops = heroPiece.details;
        gsap.set(stageImg, { scaleX: 1, transformOrigin: 'center center' });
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
          tl.to(stageImg, { scaleX: stop.scale, duration: 0.55, ease: 'none' }, at);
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
