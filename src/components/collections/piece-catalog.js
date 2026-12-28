/**
 * Yankee Furniture — Collections S5: Interactive Piece Catalog & Comparison
 * Powered by GSAP Flip for layout transitions across room tabs, material pills,
 * search queries, and Gallery/Ledger view switching. Includes an in-place
 * specimen sheet modal and a 2-piece comparison tray.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import {
  COLLECTIONS_CATALOG,
  CATALOG_ROOM_FILTERS,
  CATALOG_MATERIAL_FILTERS,
} from '@data/collections-catalog.js';
import { gsap, ScrollTrigger } from '@animations/gsap-config.js';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Mounts Section 5 (Piece Catalog, Inspect Sheet & Comparison Tray).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountPieceCatalog(parent) {
  const cleanups = [];

  let activeRoom = 'all';
  let activeMaterial = 'all';
  let searchQuery = '';
  let viewMode = 'gallery'; // 'gallery' | 'ledger'
  let compareIds = [];
  let lastTriggerEl = null;

  const reduceMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Controls bar ── */
  const roomBtns = CATALOG_ROOM_FILTERS.map((f) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `yfc-filter-btn${f.id === 'all' ? ' is-active' : ''}`,
        'data-room-filter': f.id,
        'aria-pressed': String(f.id === 'all'),
      },
      [f.label]
    )
  );

  const materialBtns = CATALOG_MATERIAL_FILTERS.map((m) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `yfc-material-btn${m.id === 'all' ? ' is-active' : ''}`,
        'data-material-filter': m.id,
        'aria-pressed': String(m.id === 'all'),
      },
      [m.label]
    )
  );

  const searchInput = createElement('input', {
    type: 'search',
    class: 'yfc-catalog__search',
    placeholder: 'Search piece or material (e.g. velvet, oak, lamp)',
    'aria-label': 'Search pieces by name or material',
  });

  const galleryViewBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfc-view-btn is-active',
      'data-view': 'gallery',
      'aria-pressed': 'true',
    },
    ['Gallery']
  );

  const ledgerViewBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfc-view-btn',
      'data-view': 'ledger',
      'aria-pressed': 'false',
    },
    ['Ledger']
  );

  const countReadout = createElement(
    'p',
    { class: 'yfc-catalog__count', 'aria-live': 'polite' },
    [`Showing ${COLLECTIONS_CATALOG.length} of ${COLLECTIONS_CATALOG.length} pieces`]
  );

  const resetBtn = createElement(
    'button',
    { type: 'button', class: 'yfc-btn yfc-btn--ghost' },
    ['Reset all filters']
  );

  const emptyStateEl = createElement(
    'div',
    { class: 'yfc-catalog__empty', hidden: 'true' },
    [
      createElement('p', { class: 'yfc-catalog__empty-msg' }, [
        'No pieces match that room, material, and search combination.',
      ]),
      resetBtn,
    ]
  );

  /* ── Cards ── */
  const cardById = new Map();
  const cardEls = COLLECTIONS_CATALOG.map((piece, idx) => {
    const inspectBtn = createElement(
      'button',
      {
        type: 'button',
        class: 'yfc-card__btn',
        'data-action': 'inspect',
        'data-piece-id': piece.id,
      },
      ['Inspect']
    );

    const compareBtn = createElement(
      'button',
      {
        type: 'button',
        class: 'yfc-card__btn yfc-card__btn--compare',
        'data-action': 'compare',
        'data-piece-id': piece.id,
        'aria-pressed': 'false',
      },
      ['Compare']
    );

    const card = createElement(
      'article',
      {
        class: 'yfc-card',
        'data-piece-id': piece.id,
        'data-room': piece.room,
        'data-materials': piece.materialTags.join(','),
      },
      [
        createElement(
          'button',
          {
            type: 'button',
            class: 'yfc-card__media',
            'data-action': 'inspect',
            'data-piece-id': piece.id,
            'data-cursor-text': 'INSPECT',
            'aria-label': `Inspect specifications for ${piece.name}`,
          },
          [
            createElement('img', {
              src: piece.image,
              srcset: unsplashSrcset(piece.image),
              sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw',
              alt: piece.imageAlt,
              class: 'yfc-card__img',
              loading: 'lazy',
              decoding: 'async',
            }),
            createElement('span', { class: 'yfc-card__num', 'aria-hidden': 'true' }, [
              pad2(idx + 1),
            ]),
          ]
        ),
        createElement('div', { class: 'yfc-card__body' }, [
          createElement('div', { class: 'yfc-card__meta' }, [
            createElement('span', { class: 'yfc-card__room' }, [piece.roomLabel]),
            createElement('span', { class: 'yfc-card__stock' }, [piece.availability]),
          ]),
          createElement('h3', { class: 'yfc-card__title' }, [piece.name]),
          createElement('p', { class: 'yfc-card__spec' }, [
            `${piece.materialLabel} · ${piece.dimensions}`,
          ]),
          createElement('div', { class: 'yfc-card__footer' }, [
            createElement('span', { class: 'yfc-card__price' }, [piece.priceDisplay]),
            createElement('div', { class: 'yfc-card__actions' }, [inspectBtn, compareBtn]),
          ]),
        ]),
      ]
    );

    cardById.set(piece.id, card);
    return card;
  });

  const gridEl = createElement(
    'div',
    { class: 'yfc-catalog__grid', 'data-view': 'gallery' },
    cardEls
  );

  /* ── Comparison Tray ── */
  const trayListEl = createElement('div', { class: 'yfc-compare-tray__items' });
  const openCompareBtn = createElement(
    'button',
    { type: 'button', class: 'yfc-btn yfc-btn--primary', disabled: 'true' },
    ['Compare pair']
  );
  const clearCompareBtn = createElement(
    'button',
    { type: 'button', class: 'yfc-btn yfc-btn--ghost' },
    ['Clear']
  );

  const compareTrayEl = createElement(
    'div',
    { class: 'yfc-compare-tray', hidden: 'true', 'aria-label': 'Selected pieces for comparison' },
    [
      createElement('div', { class: 'yfc-compare-tray__inner container-shell' }, [
        createElement('div', { class: 'yfc-compare-tray__meta' }, [
          createElement('strong', { class: 'yfc-compare-tray__title' }, ['Comparison tray']),
          createElement('span', { class: 'yfc-compare-tray__hint' }, [
            'Select up to 2 pieces to compare dimensions, materials, and lead time.',
          ]),
        ]),
        trayListEl,
        createElement('div', { class: 'yfc-compare-tray__actions' }, [
          openCompareBtn,
          clearCompareBtn,
        ]),
      ]),
    ]
  );

  /* ── In-place Modal (shared for Specimen Inspect & Pair Comparison) ── */
  const modalBodyEl = createElement('div', { class: 'yfc-modal__body' });
  const modalCloseBtn = createElement(
    'button',
    { type: 'button', class: 'yfc-modal__close', 'aria-label': 'Close panel' },
    ['Close ×']
  );

  const modalEl = createElement(
    'div',
    {
      class: 'yfc-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Piece details',
      hidden: 'true',
    },
    [
      createElement('div', { class: 'yfc-modal__backdrop' }),
      createElement('div', { class: 'yfc-modal__panel' }, [
        createElement('div', { class: 'yfc-modal__bar' }, [modalCloseBtn]),
        modalBodyEl,
      ]),
    ]
  );

  const section = createElement(
    'section',
    {
      class: 'yf-room yfc-catalog',
      id: 'catalog',
      'aria-label': 'Complete pieces catalog',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfc-catalog__head' }, [
          createElement('div', { class: 'yfc-catalog__title-wrap' }, [
            createElement('h2', { class: 'yfc-section-title' }, ['Browse every piece by room or material.']),
            createElement('p', { class: 'yfc-catalog__intro' }, [
              'Filter across all five product rooms, switch between visual plates and a specification ledger, or compare two pieces side by side.',
            ]),
          ]),
          createElement('div', { class: 'yfc-catalog__view-switch', role: 'group', 'aria-label': 'Catalog view' }, [
            galleryViewBtn,
            ledgerViewBtn,
          ]),
        ]),
        createElement('div', { class: 'yfc-catalog__controls' }, [
          createElement('div', { class: 'yfc-catalog__rooms', role: 'group', 'aria-label': 'Filter by room' }, roomBtns),
          createElement('div', { class: 'yfc-catalog__subcontrols' }, [
            createElement('div', { class: 'yfc-catalog__materials', role: 'group', 'aria-label': 'Filter by material' }, materialBtns),
            searchInput,
          ]),
          countReadout,
        ]),
        gridEl,
        emptyStateEl,
      ]),
      compareTrayEl,
      modalEl,
    ]
  );

  parent.appendChild(section);

  /* ── Filtering with GSAP Flip ── */
  function matchesPiece(piece) {
    if (activeRoom !== 'all' && piece.room !== activeRoom) return false;
    if (activeMaterial !== 'all' && !piece.materialTags.includes(activeMaterial)) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hay = `${piece.name} ${piece.roomLabel} ${piece.materialLabel} ${piece.story}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function applyFilterAndLayout(animate = true) {
    const canFlip = animate && !reduceMotion();
    const state = canFlip ? Flip.getState(cardEls) : null;

    let visibleCount = 0;
    COLLECTIONS_CATALOG.forEach((piece) => {
      const el = cardById.get(piece.id);
      if (!el) return;
      const show = matchesPiece(piece);
      if (show) {
        el.removeAttribute('hidden');
        visibleCount += 1;
      } else {
        el.setAttribute('hidden', 'true');
      }
    });

    gridEl.dataset.view = viewMode;
    emptyStateEl.toggleAttribute('hidden', visibleCount > 0);
    countReadout.textContent = `Showing ${visibleCount} of ${COLLECTIONS_CATALOG.length} pieces`;

    if (canFlip && state) {
      Flip.from(state, {
        duration: 0.48,
        ease: 'power3.out',
        stagger: 0.02,
        simple: true,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { autoAlpha: 0, scale: 0.96 },
            { autoAlpha: 1, scale: 1, duration: 0.36, ease: 'power2.out', overwrite: 'auto' }
          ),
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      ScrollTrigger.refresh();
    }
  }

  function syncCompareTray() {
    cardEls.forEach((card) => {
      const id = card.getAttribute('data-piece-id');
      const active = compareIds.includes(id);
      const btn = card.querySelector('[data-action="compare"]');
      card.classList.toggle('is-compared', active);
      if (btn) {
        btn.setAttribute('aria-pressed', String(active));
        btn.textContent = active ? 'Added' : 'Compare';
      }
    });

    compareTrayEl.toggleAttribute('hidden', compareIds.length === 0);
    openCompareBtn.disabled = compareIds.length < 2;
    openCompareBtn.textContent =
      compareIds.length === 2 ? 'Compare 2 pieces' : `Select 1 more (${compareIds.length}/2)`;

    trayListEl.replaceChildren();
    compareIds.forEach((id) => {
      const piece = COLLECTIONS_CATALOG.find((p) => p.id === id);
      if (!piece) return;
      const removeChip = createElement(
        'button',
        {
          type: 'button',
          class: 'yfc-compare-chip',
          'aria-label': `Remove ${piece.name} from comparison`,
        },
        [`${piece.name} ×`]
      );
      removeChip.addEventListener('click', () => {
        compareIds = compareIds.filter((item) => item !== id);
        syncCompareTray();
      });
      trayListEl.appendChild(removeChip);
    });
  }

  function openModal(contentNode, triggerEl, label) {
    lastTriggerEl = triggerEl || document.activeElement;
    modalBodyEl.replaceChildren();
    modalBodyEl.appendChild(contentNode);
    modalEl.setAttribute('aria-label', label);
    modalEl.removeAttribute('hidden');
    document.documentElement.classList.add('is-scroll-locked');

    if (!reduceMotion()) {
      gsap.fromTo(
        modalEl.querySelector('.yfc-modal__panel'),
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', overwrite: 'auto' }
      );
    }
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (modalEl.hasAttribute('hidden')) return;
    modalEl.setAttribute('hidden', 'true');
    document.documentElement.classList.remove('is-scroll-locked');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  function openInspectSheet(piece, triggerEl) {
    const enquiryUrl = buildEnquiryHref({
      pieceName: piece.name,
      roomName: piece.roomLabel,
      material: piece.materialLabel,
    });

    const sheet = createElement('div', { class: 'yfc-sheet' }, [
      createElement('div', { class: 'yfc-sheet__media' }, [
        createElement('img', {
          src: piece.image,
          srcset: unsplashSrcset(piece.image),
          sizes: '(max-width: 767px) 92vw, 44vw',
          alt: piece.imageAlt,
          class: 'yfc-sheet__img',
        }),
      ]),
      createElement('div', { class: 'yfc-sheet__info' }, [
        createElement('p', { class: 'yfc-sheet__room' }, [
          `${piece.roomLabel} · ${piece.year}`,
        ]),
        createElement('h3', { class: 'yfc-sheet__title' }, [piece.name]),
        createElement('p', { class: 'yfc-sheet__story' }, [piece.story]),
        createElement('dl', { class: 'yfc-sheet__specs' }, [
          createElement('div', {}, [createElement('dt', {}, ['Materials']), createElement('dd', {}, [piece.materialLabel])]),
          createElement('div', {}, [createElement('dt', {}, ['Dimensions']), createElement('dd', {}, [piece.dimensions])]),
          createElement('div', {}, [createElement('dt', {}, ['Availability']), createElement('dd', {}, [`${piece.availability} · ${piece.leadTime}`])]),
          createElement('div', {}, [createElement('dt', {}, ['Indicative price']), createElement('dd', {}, [piece.priceDisplay])]),
        ]),
        createElement('div', { class: 'yfc-sheet__actions' }, [
          createElement('a', { href: enquiryUrl, class: 'yfc-btn yfc-btn--primary' }, [
            'Enquire about this piece',
          ]),
          createElement(
            'a',
            {
              href: resolveRoute(piece.roomUrl),
              class: 'yfc-btn yfc-btn--ghost',
              'data-threshold-link': 'true',
            },
            [`Visit ${piece.roomLabel}`]
          ),
        ]),
      ]),
    ]);

    openModal(sheet, triggerEl, `${piece.name} specification sheet`);
  }

  function openComparisonSheet(triggerEl) {
    const pair = compareIds
      .map((id) => COLLECTIONS_CATALOG.find((p) => p.id === id))
      .filter(Boolean);
    if (pair.length < 2) return;

    const cols = pair.map((piece) => {
      const enquiryUrl = buildEnquiryHref({
        pieceName: piece.name,
        roomName: piece.roomLabel,
        material: piece.materialLabel,
      });

      return createElement('div', { class: 'yfc-compare-col' }, [
        createElement('img', {
          src: piece.image,
          srcset: unsplashSrcset(piece.image),
          sizes: '(max-width: 767px) 88vw, 38vw',
          alt: piece.imageAlt,
          class: 'yfc-compare-col__img',
        }),
        createElement('h3', { class: 'yfc-compare-col__title' }, [piece.name]),
        createElement('dl', { class: 'yfc-sheet__specs' }, [
          createElement('div', {}, [createElement('dt', {}, ['Room']), createElement('dd', {}, [piece.roomLabel])]),
          createElement('div', {}, [createElement('dt', {}, ['Dimensions']), createElement('dd', {}, [piece.dimensions])]),
          createElement('div', {}, [createElement('dt', {}, ['Materials']), createElement('dd', {}, [piece.materialLabel])]),
          createElement('div', {}, [createElement('dt', {}, ['Availability']), createElement('dd', {}, [`${piece.availability} · ${piece.leadTime}`])]),
          createElement('div', {}, [createElement('dt', {}, ['Indicative price']), createElement('dd', {}, [piece.priceDisplay])]),
        ]),
        createElement('div', { class: 'yfc-compare-col__actions' }, [
          createElement('a', { href: enquiryUrl, class: 'yfc-btn yfc-btn--primary' }, ['Enquire']),
          createElement('a', { href: resolveRoute(piece.roomUrl), class: 'yfc-inline-link' }, [
            `Open ${piece.roomLabel}`,
          ]),
        ]),
      ]);
    });

    const wrap = createElement('div', { class: 'yfc-compare-grid' }, cols);
    openModal(wrap, triggerEl, 'Side-by-side piece comparison');
  }

  /* ── Event wiring ── */
  roomBtns.forEach((btn) => {
    cleanups.push(
      on(btn, 'click', () => {
        activeRoom = btn.getAttribute('data-room-filter') || 'all';
        roomBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        applyFilterAndLayout(true);
      })
    );
  });

  materialBtns.forEach((btn) => {
    cleanups.push(
      on(btn, 'click', () => {
        activeMaterial = btn.getAttribute('data-material-filter') || 'all';
        materialBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        applyFilterAndLayout(true);
      })
    );
  });

  cleanups.push(
    on(searchInput, 'input', () => {
      searchQuery = searchInput.value.trim();
      applyFilterAndLayout(true);
    })
  );

  [galleryViewBtn, ledgerViewBtn].forEach((btn) => {
    cleanups.push(
      on(btn, 'click', () => {
        const nextView = btn.getAttribute('data-view');
        if (!nextView || nextView === viewMode) return;
        viewMode = nextView;
        [galleryViewBtn, ledgerViewBtn].forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        applyFilterAndLayout(true);
      })
    );
  });

  cleanups.push(
    on(resetBtn, 'click', () => {
      activeRoom = 'all';
      activeMaterial = 'all';
      searchQuery = '';
      searchInput.value = '';
      roomBtns.forEach((b) => {
        const active = b.getAttribute('data-room-filter') === 'all';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      materialBtns.forEach((b) => {
        const active = b.getAttribute('data-material-filter') === 'all';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyFilterAndLayout(true);
    })
  );

  cleanups.push(
    on(gridEl, 'click', (e) => {
      const targetBtn = e.target.closest('[data-action]');
      if (!targetBtn) return;
      const action = targetBtn.getAttribute('data-action');
      const id = targetBtn.getAttribute('data-piece-id');
      const piece = COLLECTIONS_CATALOG.find((p) => p.id === id);
      if (!piece) return;

      if (action === 'inspect') {
        openInspectSheet(piece, targetBtn);
      } else if (action === 'compare') {
        if (compareIds.includes(id)) {
          compareIds = compareIds.filter((item) => item !== id);
        } else {
          compareIds = compareIds.length >= 2 ? [compareIds[1], id] : [...compareIds, id];
        }
        syncCompareTray();
      }
    }),
    on(openCompareBtn, 'click', () => openComparisonSheet(openCompareBtn)),
    on(clearCompareBtn, 'click', () => {
      compareIds = [];
      syncCompareTray();
    }),
    on(modalCloseBtn, 'click', closeModal),
    on(modalEl.querySelector('.yfc-modal__backdrop'), 'click', closeModal),
    on(window, 'keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    })
  );

  return () => {
    closeModal();
    cleanups.forEach((fn) => fn());
  };
}
