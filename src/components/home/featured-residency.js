/**
 * Yankee Furniture — Home S5: Featured Commission ("Shop This Room")
 * Shows a completed Owerri living room paired with a clickable piece ledger
 * so visitors can enquire on individual pieces OR commission the full room.
 * Animations (ANIMATIONS.md):
 *   - Image Layered Reveal (§3.11) + Clip-Path Image Reveal (§3.1) on 3-photo collage
 *   - Split Text Reveal (§4.1) on the client quote
 *   - Letter Spacing Animation (§4.5) on eyebrow coordinates
 *   - Magnetic Cursor (§1) on primary commission CTA
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { formatNaira } from '@utils/format.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { HOME_EDITIONS, HOME_RESIDENCY } from '@data/home-store.js';

export function initFeaturedResidency(parent) {
  const eyebrowEl = createElement('p', { class: 'yfh-eyebrow' }, [HOME_RESIDENCY.eyebrow]);
  const titleEl = createElement('h2', { class: 'yfh-residency__title' }, [HOME_RESIDENCY.title]);
  const quoteEl = createElement('blockquote', { class: 'yfh-residency__quote' }, [
    HOME_RESIDENCY.quote,
  ]);
  const briefEl = createElement('p', { class: 'yfh-residency__brief' }, [HOME_RESIDENCY.brief]);

  const primaryPlate = createElement('figure', { class: 'yfh-collage__primary' }, [
    createElement('div', { class: 'yfh-collage__frame' }, [
      createElement('img', {
        src: HOME_RESIDENCY.primaryImage.url,
        srcset: unsplashSrcset(HOME_RESIDENCY.primaryImage.url),
        sizes: '(max-width: 1023px) 100vw, 56vw',
        alt: HOME_RESIDENCY.primaryImage.alt,
        class: 'yfh-collage__img',
        loading: 'lazy',
        decoding: 'async',
      }),
    ]),
    createElement('figcaption', { class: 'yfh-caption' }, [HOME_RESIDENCY.location]),
  ]);

  const detailPlates = HOME_RESIDENCY.detailImages.map((img, idx) =>
    createElement('figure', { class: `yfh-collage__detail yfh-collage__detail--${idx + 1}` }, [
      createElement('div', { class: 'yfh-collage__frame' }, [
        createElement('img', {
          src: img.url,
          srcset: unsplashSrcset(img.url),
          sizes: '(max-width: 767px) 46vw, 24vw',
          alt: img.alt,
          class: 'yfh-collage__img',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]),
      createElement('figcaption', { class: 'yfh-caption' }, [img.caption]),
    ])
  );

  const collageEl = createElement('div', { class: 'yfh-collage' }, [primaryPlate, ...detailPlates]);

  const linkedPieces = HOME_RESIDENCY.pieceIds
    .map((id) => HOME_EDITIONS.find((p) => p.id === id))
    .filter(Boolean);

  const shopRows = linkedPieces.map((piece) =>
    createElement('li', { class: 'yfh-shop-row' }, [
      createElement('div', { class: 'yfh-shop-row__info' }, [
        createElement('a', { href: resolveRoute(piece.route), class: 'yfh-shop-row__name' }, [
          piece.name,
        ]),
        createElement('span', { class: 'yfh-shop-row__price' }, [
          `${piece.priceNote} ${formatNaira(piece.price)}`,
        ]),
      ]),
      createElement(
        'a',
        {
          href: resolveRoute(
            buildEnquiryHref({ intent: 'piece', about: piece.name, from: 'home-residency' })
          ),
          class: 'yfh-shop-row__enquire',
          'aria-label': `Enquire about ${piece.name}`,
        },
        ['Enquire']
      ),
    ])
  );

  const shopListWrap = createElement('div', { class: 'yfh-residency__shop' }, [
    createElement('p', { class: 'yfh-residency__shop-label' }, ['Pieces in this room']),
    createElement('ul', { class: 'yfh-shop-list', role: 'list' }, shopRows),
  ]);

  const commissionCta = createElement(
    'a',
    {
      href: resolveRoute('/collections/interior-design/'),
      class: 'yfh-btn-solid-dark',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.2',
    },
    [
      createElement('span', {}, ['Commission a Full Room']),
      createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
    ]
  );

  const projectsLink = createElement(
    'a',
    {
      href: resolveRoute('/gallery/completed-projects/'),
      class: 'yfh-text-link',
    },
    [
      createElement('span', {}, ['All completed residences']),
      createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
    ]
  );

  const contentCol = createElement('div', { class: 'yfh-residency__content' }, [
    eyebrowEl,
    titleEl,
    quoteEl,
    briefEl,
    shopListWrap,
    createElement('div', { class: 'yfh-residency__ctas' }, [commissionCta, projectsLink]),
  ]);

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-room--light yfh-residency',
      id: 'residency',
      'aria-label': 'Featured interior design commission',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfh-residency__grid' }, [collageEl, contentCol]),
      ]),
    ]
  );

  parent.appendChild(section);

  let cleanupMagnetic = () => {};

  withMotionGuard(() => {
    const frames = collageEl.querySelectorAll('.yfh-collage__frame');
    const imgs = collageEl.querySelectorAll('.yfh-collage__img');
    const quoteWords = splitWordsToMasks(quoteEl);

    gsap.set(eyebrowEl, { opacity: 0, letterSpacing: '0.28em' });
    gsap.set([titleEl, briefEl], { autoAlpha: 0, y: 20 });
    gsap.set(quoteWords, { yPercent: 112 });
    gsap.set(shopRows, { autoAlpha: 0, y: 16 });
    gsap.set(frames, { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(imgs, { scale: 1.07 });

    // Layered multi-photo entrance (ANIMATIONS.md §3.11)
    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          toggleActions: 'play none none reset',
        },
      })
      .to(eyebrowEl, { opacity: 1, letterSpacing: '0.16em', duration: 0.7, ease: 'power3.out' }, 0)
      .to(titleEl, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out' }, 0.06)
      .to(
        frames,
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, stagger: 0.16, ease: 'power3.out' },
        0.06
      )
      .to(imgs, { scale: 1, duration: 1.15, stagger: 0.16, ease: 'power3.out' }, 0.06)
      .to(quoteWords, { yPercent: 0, duration: 0.75, stagger: 0.035, ease: 'power3.out' }, 0.2)
      .to(briefEl, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.35)
      .to(shopRows, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, 0.42);

    cleanupMagnetic = initMagneticTargets(section);
  });

  return () => {
    cleanupMagnetic();
  };
}
