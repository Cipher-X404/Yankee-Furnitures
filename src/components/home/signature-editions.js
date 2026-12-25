/**
 * Yankee Furniture — Home S3: The Edit ("The Signature Editions")
 *
 * Presented as a drawing-sheet catalogue: a hairline title block carrying the
 * live plate counts, a segmented filter rail with a running readout, then the
 * editions hung as indexed specimen plates — tick-marked frames, spec lines,
 * indicative NGN pricing, and a direct enquiry handoff (no cart, no bag).
 *
 * Animations (ANIMATIONS.md):
 *   - Split Text Reveal (§4.1) on the heading
 *   - Letter Spacing Animation (§4.5) on the eyebrow
 *   - Clip-Path Image Reveal (§3.1) + Grayscale-to-Color Reveal (§3.10) on plates
 *   - Text Cursor (§1) on plate frames (data-cursor-text="VIEW")
 *   - Magnetic Cursor (§1) on the browse-all CTA
 */

import { createElement, on } from '@utils/dom.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { formatNaira } from '@utils/format.js';
import { withMotionGuard, refreshScrollTriggers } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { HOME_EDITIONS, HOME_EDITION_FILTERS } from '@data/home-store.js';
import { ARTWORKS } from '@data/artworks.js';
import { framedArt, roomImg } from '@components/collection-worlds/shared.js';

const ART_BY_IMAGE = new Map(ARTWORKS.map((art) => [art.image, art]));

/** Two-digit plate numbering (01 … 07). */
const pad2 = (value) => String(value).padStart(2, '0');

/** Plate numbers follow the full catalogue order, so filtering never reshuffles them. */
const PLATE_INDEX = new Map(HOME_EDITIONS.map((piece, index) => [piece.id, pad2(index + 1)]));

/**
 * Builds the title-block spec rows straight from the catalogue, so the sheet
 * never advertises a count the stockroom can't back up.
 */
function createSheetSpec() {
  const readyCount = HOME_EDITIONS.filter((p) => p.availability !== 'Made to Order').length;
  const madeCount = HOME_EDITIONS.filter((p) => p.availability === 'Made to Order').length;
  const weeks = HOME_EDITIONS.filter((p) => p.availability === 'Made to Order').flatMap((p) =>
    (p.leadTime.match(/\d+/g) || []).map(Number)
  );

  const rows = [
    ['Editions in this sheet', `${pad2(HOME_EDITIONS.length)} pieces`],
    ['Ready to deliver', `${pad2(readyCount)} pieces`],
    ['Made to order', `${pad2(madeCount)} pieces`],
    ['Lead time', weeks.length ? `${Math.min(...weeks)}–${Math.max(...weeks)} weeks` : 'Ready now'],
  ];

  return createElement(
    'dl',
    { class: 'yfh-editions__spec' },
    rows.map(([key, value]) =>
      createElement('div', { class: 'yfh-editions__spec-row' }, [
        createElement('dt', { class: 'yfh-editions__spec-key' }, [key]),
        createElement('dd', { class: 'yfh-editions__spec-val' }, [value]),
      ])
    )
  );
}

/**
 * Builds one specimen plate: a tick-marked framed image, an index badge, and a
 * label block (category · stock / name / spec / price · enquiry).
 */
function createPlate(piece) {
  const isFeatured = Boolean(piece.featured);

  const art =
    piece.category === 'paintings'
      ? ART_BY_IMAGE.get(piece.image) || ARTWORKS.find((a) => a.title === piece.name) || null
      : null;

  const frameChildren = art
    ? [framedArt(art, { className: 'yfh-edition__salon-frame' })]
    : [
        roomImg(piece.image, piece.alt, 'yfh-edition__img', {
          sizes: isFeatured ? '(max-width: 767px) 100vw, 54vw' : '(max-width: 767px) 100vw, 30vw',
        }),
      ];

  if (!art) {
    frameChildren.push(
      createElement('span', { class: 'yfh-edition__index', 'aria-hidden': 'true' }, [
        PLATE_INDEX.get(piece.id) || '',
      ])
    );
  }

  const frameEl = createElement(
    'a',
    {
      href: resolveRoute(piece.route),
      class: `yfh-edition__frame${art ? ' yfh-edition__frame--art is-color' : ''}`,
      'data-cursor-text': 'VIEW',
      'aria-label': `View ${piece.name} in ${piece.categoryLabel}`,
    },
    [
      ...frameChildren,
      createElement(
        'span',
        { class: 'yfh-edition__ticks', 'aria-hidden': 'true' },
        Array.from({ length: 4 }, () => createElement('i', { class: 'yfh-edition__tick' }))
      ),
    ]
  );

  const labelChildren = [
    createElement('div', { class: 'yfh-edition__meta-top' }, [
      createElement('span', { class: 'yfh-edition__category' }, [piece.categoryLabel]),
      createElement('span', { class: 'yfh-edition__stock' }, [
        `${piece.availability} · ${piece.leadTime}`,
      ]),
    ]),
    createElement('h3', { class: 'yfh-edition__name' }, [
      createElement('a', { href: resolveRoute(piece.route), class: 'yfh-edition__name-link' }, [
        piece.name,
      ]),
    ]),
    createElement('p', { class: 'yfh-edition__spec' }, [
      `${piece.material} — ${piece.dimensions}`,
    ]),
  ];

  if (isFeatured) {
    labelChildren.push(createElement('p', { class: 'yfh-edition__story' }, [piece.story]));
  }

  labelChildren.push(
    createElement('div', { class: 'yfh-edition__footer' }, [
      createElement('div', { class: 'yfh-edition__price' }, [
        createElement('span', { class: 'yfh-edition__price-note' }, [piece.priceNote]),
        createElement('span', { class: 'yfh-edition__price-value' }, [formatNaira(piece.price)]),
      ]),
      createElement(
        'a',
        {
          href: resolveRoute(
            buildEnquiryHref({ intent: 'piece', about: piece.name, from: 'home-editions' })
          ),
          class: 'yfh-edition__enquire',
        },
        [
          createElement('span', {}, ['Enquire']),
          createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
        ]
      ),
    ])
  );

  return createElement(
    'figure',
    {
      class: `yfh-edition${isFeatured ? ' yfh-edition--featured' : ''}${art ? ' yfh-edition--art' : ''}`,
      'data-category': piece.category,
    },
    [frameEl, createElement('p', { class: 'yfh-edition__label' }, labelChildren)]
  );
}

export function initSignatureEditions(parent) {
  const eyebrowEl = createElement('p', { class: 'yfh-eyebrow' }, [
    '02 / The Sheet — Ready & Made to Order',
  ]);

  const headingEl = createElement('h2', { class: 'yfh-editions__title' }, [
    'The Signature Editions.',
  ]);

  const subnoteEl = createElement('p', { class: 'yfh-editions__note' }, [
    'Indicative starting prices in NGN. Dimensions, stone tops, and upholstery fabrics can be tailored before fabrication.',
  ]);

  const specEl = createSheetSpec();

  const sheetEl = createElement('div', { class: 'yfh-editions__sheet' }, [
    createElement('div', { class: 'yfh-editions__sheet-main' }, [eyebrowEl, headingEl, subnoteEl]),
    specEl,
  ]);

  let activeFilter = 'all';
  const filterBtns = HOME_EDITION_FILTERS.map((filter) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `yfh-filter-btn${filter.id === 'all' ? ' is-active' : ''}`,
        'data-filter-id': filter.id,
        'aria-pressed': filter.id === 'all' ? 'true' : 'false',
      },
      [filter.label]
    )
  );

  const filterBar = createElement(
    'div',
    { class: 'yfh-filters', role: 'toolbar', 'aria-label': 'Filter furniture editions' },
    filterBtns
  );

  const countEl = createElement('p', { class: 'yfh-editions__count', 'aria-live': 'polite' }, ['']);

  const toolbarEl = createElement('div', { class: 'yfh-editions__toolbar' }, [filterBar, countEl]);

  const wallEl = createElement('div', { class: 'yfh-editions__wall' }, []);

  const viewAllLink = createElement(
    'a',
    {
      href: resolveRoute('/collections/'),
      class: 'yfh-btn-outline-dark',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.2',
    },
    [
      createElement('span', {}, ['Browse all 7 collections']),
      createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
    ]
  );

  const footerWrap = createElement('div', { class: 'yfh-editions__cta-bar' }, [
    createElement('p', { class: 'yfh-editions__cta-note' }, [
      'Need a custom dining length, modular shape, or full room package?',
    ]),
    viewAllLink,
  ]);

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-room--light yfh-editions',
      id: 'editions',
      'aria-label': 'The edit — signature furniture editions for sale',
    },
    [createElement('div', { class: 'container-shell' }, [sheetEl, toolbarEl, wallEl, footerWrap])]
  );

  parent.appendChild(section);

  const cleanupFns = [];

  const setCount = (shown) => {
    countEl.textContent = `${pad2(shown)} / ${pad2(HOME_EDITIONS.length)} pieces`;
  };

  const revealPlates = (plates, immediate = false) => {
    // This section stages its own plate reveal — keep the site-wide
    // Measured Reveal from double-animating the same works.
    plates.forEach((plate) => {
      plate.dataset.yfHandled = '1';
    });
    withMotionGuard(
      () => {
        const frames = plates.map((p) => p.querySelector('.yfh-edition__frame'));
        const labels = plates.map((p) => p.querySelector('.yfh-edition__label'));

        gsap.set(frames, { clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.set(labels, { autoAlpha: 0, y: 18 });

        const tl = immediate
          ? gsap.timeline()
          : gsap.timeline({
              scrollTrigger: {
                trigger: wallEl,
                start: 'top 90%',
                toggleActions: 'play none none reset',
              },
            });

        tl.to(
          frames,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, stagger: 0.08, ease: 'power3.out' },
          0
        ).to(labels, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.14);

        if (immediate) {
          frames.forEach((frame) => frame?.classList.add('is-color'));
        }
      },
      () => {
        plates.forEach((plate) => plate.querySelector('.yfh-edition__frame')?.classList.add('is-color'));
      }
    );
  };

  const renderWall = (filterId, animateImmediate = false) => {
    const items =
      filterId === 'all'
        ? HOME_EDITIONS
        : HOME_EDITIONS.filter((piece) => piece.category === filterId);

    const plates = items.map(createPlate);
    wallEl.classList.toggle('is-filtered', filterId !== 'all');
    wallEl.replaceChildren(...plates);
    setCount(items.length);

    if (animateImmediate) {
      revealPlates(plates, true);
      window.requestAnimationFrame(() => refreshScrollTriggers());
    } else {
      revealPlates(plates, false);
      withMotionGuard(
        () => {
          plates.forEach((plate) => {
            const frame = plate.querySelector('.yfh-edition__frame');
            gsap.to(
              {},
              {
                scrollTrigger: {
                  trigger: plate,
                  start: 'top 88%',
                  onEnter: () => frame?.classList.add('is-color'),
                  onEnterBack: () => frame?.classList.add('is-color'),
                  onLeaveBack: () => frame?.classList.remove('is-color'),
                },
              }
            );
          });
        },
        () => {
          plates.forEach((plate) =>
            plate.querySelector('.yfh-edition__frame')?.classList.add('is-color')
          );
        }
      );
    }
  };

  renderWall('all', false);

  filterBtns.forEach((btn) => {
    cleanupFns.push(
      on(btn, 'click', () => {
        const nextId = btn.dataset.filterId;
        if (!nextId || nextId === activeFilter) return;
        activeFilter = nextId;
        filterBtns.forEach((other) => {
          const isMatch = other === btn;
          other.classList.toggle('is-active', isMatch);
          other.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        renderWall(nextId, true);
      })
    );
  });

  withMotionGuard(() => {
    const words = splitWordsToMasks(headingEl);
    const specRows = Array.from(specEl.querySelectorAll('.yfh-editions__spec-row'));

    gsap.set(eyebrowEl, { opacity: 0, letterSpacing: '0.28em' });
    gsap.set(words, { yPercent: 112 });
    gsap.set([subnoteEl, toolbarEl, ...specRows], { autoAlpha: 0, y: 16 });

    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          toggleActions: 'play none none reset',
        },
      })
      .to(eyebrowEl, { opacity: 1, letterSpacing: '0.16em', duration: 0.7, ease: 'power3.out' }, 0)
      .to(words, { yPercent: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out' }, 0.08)
      .to(specRows, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' }, 0.2)
      .to([subnoteEl, toolbarEl], { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }, 0.32);

    cleanupFns.push(initMagneticTargets(section));
  });

  return () => {
    cleanupFns.forEach((fn) => fn());
  };
}
