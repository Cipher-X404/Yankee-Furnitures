/**
 * Yankee Furniture — Decor S1–S2 (07-decor.md)
 * The page is a Wunderkammer — a cabinet of curiosities. S2: a wall of niches;
 * the lamp lights one niche at a time and a museum label slides up. Click pulls
 * the object forward (inline, aria-expanded). Objects lit once stay lit.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { hasFinePointer } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { piecesByRoom } from '@data/pieces.js';

/**
 * Mounts S1 (threshold + cabinet edge) and S2 (the cabinet).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initCabinet(parent) {
  const objects = piecesByRoom('decor');

  /* ---------- S1 ---------- */
  const edge = createElement('div', { class: 'yf-cabinet__edge', 'aria-hidden': 'true' });

  mountThreshold(parent, {
    eyebrow: '02.05 · DECOR · THE VIGNETTE SHELF',
    headline: 'Small things. Whole rooms.',
    body:
      'Vases, trays, mirrors and lights — the objects that finish a room. Chosen the way ' +
      'we choose everything: by hand, by material, by the way they hold the light.',
    extra: edge,
    label: 'The Vignette Shelf',
  });

  /* ---------- S2 — the cabinet ---------- */
  const offs = [];

  const niches = objects.map((piece, index) => {
    const detail = createElement('div', { class: 'yf-niche__detail', id: `niche-detail-${piece.id}` }, [
      createElement('p', { class: 'yf-niche__prov yf-eyebrow' }, [
        `${piece.label} · ${piece.provenance.year}`,
      ]),
      createElement('p', { class: 'yf-niche__story' }, [piece.story]),
      createElement(
        'a',
        {
          href: resolveRoute(
            buildEnquiryHref({ intent: 'piece', about: piece.name, from: 'decor' })
          ),
          class: 'yf-ensemble__link',
        },
        ['Enquire →']
      ),
    ]);

    const btn = createElement(
      'button',
      {
        type: 'button',
        class: 'yf-niche__btn',
        'aria-expanded': 'false',
        'aria-controls': `niche-detail-${piece.id}`,
      },
      [
        createElement('img', {
          src: piece.image,
          srcset: unsplashSrcset(piece.image),
          sizes: '(min-width: 64rem) 33vw, 50vw',
          alt: piece.imageAlt,
          class: 'yf-niche__img',
          loading: 'lazy',
          decoding: 'async',
        }),
        createElement('span', { class: 'yf-niche__label' }, [
          createElement('span', { class: 'yf-niche__specimen' }, [piece.label]),
          createElement('span', { class: 'yf-niche__name' }, [piece.name]),
        ]),
      ]
    );

    const niche = createElement(
      'div',
      { class: `yf-niche yf-niche--${index % 6}`, 'data-niche': piece.id },
      [btn, detail]
    );

    btn.addEventListener('click', () => {
      const open = niche.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      niche.classList.add('is-lit');
    });

    if (hasFinePointer()) {
      offs.push(on(btn, 'mouseenter', () => niche.classList.add('is-lit')));
    }

    return niche;
  });

  // Scroll-into-view lights each niche once (touch/keyboard parity)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-lit');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.55 }
  );
  niches.forEach((niche) => observer.observe(niche));
  offs.push(() => observer.disconnect());

  const wall = createElement('div', { class: 'yf-cabinet__wall' }, niches);

  const section = createElement(
    'section',
    { class: 'yf-room yf-cabinet', 'aria-label': 'The cabinet' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE CABINET · SPECIMENS IN THEIR NICHES']),
        wall,
      ]),
    ]
  );
  parent.appendChild(section);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      gsap.set(niches, { autoAlpha: 0, y: 18 });
      gsap.to(niches, {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.06,
        scrollTrigger: { trigger: wall, start: 'top 78%', once: true },
      });
    },
    () => {
      niches.forEach((niche) => niche.classList.add('is-lit'));
    }
  );

  return () => offs.forEach((off) => off());
}
