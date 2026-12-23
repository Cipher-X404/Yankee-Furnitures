/**
 * Decor & Objects World — "The Object Library" (02.05)
 * Palette: warm bone paper, oxidised brass hairlines, specimen catalogue numbering.
 * Signature interactions:
 *   1) "Build a Shelf Edit" interactive pinboard (up to 5 pinned objects, live indicative total)
 *   2) Working category filters on all 9 objects (sorted by specimen number)
 */

import { createElement } from '@utils/dom.js';
import { formatNaira } from '@utils/format.js';
import { piecesByRoom } from '@data/pieces.js';
import { refreshScrollTriggers } from '@animations/animation-utils.js';
import {
  localImg,
  pieceCard,
  enquiryLink,
  enquiryHref,
  mountNextWorld,
  gentleReveal,
} from './shared.js';

const GROUPS = [
  {
    id: 'all',
    label: 'All Objects',
    ids: null,
  },
  {
    id: 'tabletop',
    label: 'Tabletop & Candlelight',
    ids: ['orbit-tray', 'still-vase', 'tide-bowl', 'ember-candle-holder', 'halo-votive'],
  },
  {
    id: 'wall',
    label: 'Mirrors & Frames',
    ids: ['arc-mirror', 'horizon-frame'],
  },
  {
    id: 'sculpture',
    label: 'Sculpture & Linen',
    ids: ['column-sculpture', 'linen-runner'],
  },
];

export function initDecorWorld(mainEl) {
  const cleanups = [];
  const objects = piecesByRoom('decor')
    .slice()
    .sort((a, b) => Number(a.specimen || 0) - Number(b.specimen || 0));
  const byId = new Map(objects.map((o) => [o.id, o]));

  /* ---------- Hero ---------- */
  const hero = createElement('section', { class: 'wdc-hero yf-room--light' }, [
    createElement('div', { class: 'container-shell wdc-hero__grid' }, [
      createElement('div', { class: 'wdc-hero__copy' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['02.05 · Decor and objects · The library']),
        createElement('h1', { class: 'wdc-hero__title' }, ['Small objects for whole rooms.']),
        createElement('p', { class: 'wdc-hero__body' }, [
          'Nine specimens in brass, stoneware, stone, oak, rattan and washed linen. Not a lot of clutter — ' +
            'just the right five objects, given enough space to breathe.',
        ]),
        createElement('div', { class: 'wdc-hero__ctas' }, [
          createElement('a', { href: '#decor-library', class: 'yw-btn yw-btn--dark' }, [
            'Browse 9 Objects',
          ]),
          createElement('a', { href: '#shelf-board', class: 'yw-btn yw-btn--outline-dark' }, [
            'Build a Shelf Edit',
          ]),
        ]),
        createElement('ul', { class: 'wdc-hero__facts' }, [
          createElement('li', {}, ['Ready to pickup same-day on 6 of 9']),
          createElement('li', {}, ['Indicative NGN prices per item']),
          createElement('li', {}, ['Shown in full proportion — no cropped shapes']),
        ]),
      ]),
      createElement('div', { class: 'wdc-hero__media' }, [
        createElement('figure', { class: 'wdc-hero__shelf' }, [
          localImg(
            '/images/rooms/shelf-styled.webp',
            'Warm wooden shelves styled with pottery, framed prints and woven baskets',
            'wdc-hero__shelf-img',
            { loading: 'eager' }
          ),
          createElement('p', { class: 'yw-caption yw-caption--dark' }, [
            'Concept setting · styling study',
          ]),
        ]),
        createElement('figure', { class: 'wdc-hero__specimen-float' }, [
          localImg(
            '/images/rooms/decor-vase.webp',
            'Arch-shaped white stoneware vase',
            'wdc-hero__float-img',
            { loading: 'lazy' }
          ),
          createElement('p', { class: 'wdc-hero__float-cap' }, ['Specimen 02 · Still Vase']),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- Build a Shelf Edit (pinboard) ---------- */
  const DEFAULT_PINS = ['still-vase', 'orbit-tray', 'ember-candle-holder'];
  let pinnedIds = DEFAULT_PINS.slice();

  const boardGrid = createElement('div', { class: 'wdc-board__grid' });
  const emptyNote = createElement('p', { class: 'wdc-board__empty' }, [
    'The board is empty. Pin objects from the catalogue on the right to compose your shelf edit.',
  ]);
  const countLabel = createElement('span', { class: 'wdc-board__count' }, ['']);
  const totalLabel = createElement('strong', { class: 'wdc-board__total' }, ['₦0']);
  const statusMsg = createElement('p', {
    class: 'wdc-board__status',
    'aria-live': 'polite',
  }, ['']);
  const boardEnquire = enquiryLink(
    { intent: 'piece', about: 'a shelf edit of Decor objects', from: 'decor' },
    'Enquire about this shelf edit',
    'yw-btn yw-btn--dark'
  );

  const railRows = objects.map((obj) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: 'wdc-rail__btn',
        'aria-pressed': String(pinnedIds.includes(obj.id)),
        'data-pin-id': obj.id,
      },
      [
        createElement('span', { class: 'wdc-rail__pin' }, [
          createElement('i', { class: 'ri-add-line', 'aria-hidden': 'true' }),
        ]),
        createElement('span', { class: 'wdc-rail__thumb' }, [
          localImg(obj.image, '', 'wdc-rail__img'),
        ]),
        createElement('span', { class: 'wdc-rail__text' }, [
          createElement('span', { class: 'wdc-rail__name' }, [obj.name]),
          createElement('span', { class: 'wdc-rail__mat' }, [obj.label]),
        ]),
        createElement('span', { class: 'wdc-rail__price' }, [formatNaira(obj.price)]),
      ]
    );
    btn.addEventListener('click', () => togglePin(obj.id));
    return btn;
  });

  function togglePin(id) {
    if (pinnedIds.includes(id)) {
      pinnedIds = pinnedIds.filter((p) => p !== id);
      statusMsg.textContent = 'Removed from your shelf board.';
    } else if (pinnedIds.length >= 5) {
      statusMsg.textContent = 'Five objects is our maximum for a calm shelf — unpin one first to swap it.';
      renderBoard();
      return;
    } else {
      pinnedIds = [...pinnedIds, id];
      statusMsg.textContent = 'Pinned to your shelf board.';
    }
    renderBoard();
  }

  function renderBoard() {
    const pinned = pinnedIds.map((id) => byId.get(id)).filter(Boolean);

    railRows.forEach((btn) => {
      const id = btn.getAttribute('data-pin-id');
      const active = pinnedIds.includes(id);
      btn.classList.toggle('is-pinned', active);
      btn.setAttribute('aria-pressed', String(active));
      const icon = btn.querySelector('.wdc-rail__pin i');
      if (icon) icon.className = active ? 'ri-check-line' : 'ri-add-line';
    });

    countLabel.textContent = `${pinned.length} of 5 objects pinned`;
    const total = pinned.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
    totalLabel.textContent = formatNaira(total);

    if (pinned.length === 0) {
      boardGrid.replaceChildren(emptyNote);
    } else {
      boardGrid.replaceChildren(
        ...pinned.map((obj, idx) => {
          const removeBtn = createElement(
            'button',
            {
              type: 'button',
              class: 'wdc-slip__remove',
              'aria-label': `Remove ${obj.name} from shelf board`,
            },
            ['×']
          );
          removeBtn.addEventListener('click', () => togglePin(obj.id));
          return createElement('figure', { class: 'wdc-slip' }, [
            createElement('span', { class: 'wdc-slip__pin-dot', 'aria-hidden': 'true' }),
            removeBtn,
            localImg(obj.image, obj.imageAlt || obj.name, 'wdc-slip__img'),
            createElement('p', { class: 'wdc-slip__cap' }, [
              createElement('span', { class: 'wdc-slip__num' }, [`SPECIMEN ${String(idx + 1).padStart(2, '0')}`]),
              createElement('span', { class: 'wdc-slip__name' }, [obj.name]),
              createElement('span', { class: 'wdc-slip__price' }, [formatNaira(obj.price)]),
            ]),
          ]);
        })
      );
    }

    if (pinned.length === 0) {
      boardEnquire.setAttribute(
        'href',
        enquiryHref({ intent: 'visit', about: 'styling advice for my shelf', from: 'decor' })
      );
      boardEnquire.textContent = 'Ask for shelf styling advice';
    } else {
      const names = pinned.map((p) => p.name.replace(/^The /, '')).join(', ');
      const about = names.length <= 86 ? `a shelf edit (${names})` : `a shelf edit of ${pinned.length} Decor objects`;
      boardEnquire.textContent = `Enquire about these ${pinned.length} objects`;
      boardEnquire.setAttribute(
        'href',
        enquiryHref({ intent: 'piece', about, from: 'decor' })
      );
    }
  }

  const clearBtn = createElement('button', { type: 'button', class: 'wdc-board__clear' }, ['Clear board']);
  clearBtn.addEventListener('click', () => {
    pinnedIds = [];
    statusMsg.textContent = 'Shelf board cleared.';
    renderBoard();
  });

  const boardSection = createElement('section', { class: 'wdc-board-sec', id: 'shelf-board' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Shelf pinboard · Compose a vignette']),
          createElement('h2', { class: 'yw-title' }, ['Compose your shelf before buying.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Choose up to five objects. Each slip is shown at its natural proportions; the total sums their indicative individual prices.',
        ]),
      ]),
      createElement('div', { class: 'wdc-board-layout' }, [
        createElement('div', { class: 'wdc-board' }, [
          createElement('div', { class: 'wdc-board__bar' }, [
            countLabel,
            clearBtn,
          ]),
          boardGrid,
          createElement('div', { class: 'wdc-board__summary' }, [
            createElement('div', {}, [
              createElement('span', { class: 'wdc-board__sum-label' }, ['Indicative set total (sum of items)']),
              totalLabel,
            ]),
            boardEnquire,
          ]),
          statusMsg,
        ]),
        createElement('div', { class: 'wdc-rail', role: 'group', 'aria-label': 'Catalogue of objects to pin' }, [
          createElement('p', { class: 'wdc-rail__heading' }, ['THE 9 SPECIMENS — CLICK TO PIN OR UNPIN']),
          ...railRows,
        ]),
      ]),
    ]),
  ]);
  renderBoard();
  mainEl.appendChild(boardSection);

  /* ---------- Object Library (9 sorted specimens with working filters) ---------- */
  let activeGroup = 'all';
  const wallGrid = createElement('div', { class: 'wdc-library-grid' });
  const wallCount = createElement('p', { class: 'wdc-library__count', 'aria-live': 'polite' }, ['']);

  function renderLibrary() {
    const group = GROUPS.find((g) => g.id === activeGroup) || GROUPS[0];
    const list = group.ids
      ? group.ids.map((id) => byId.get(id)).filter(Boolean)
      : objects;
    wallGrid.replaceChildren(
      ...list.map((obj) =>
        pieceCard(obj, {
          className: 'wdc-card',
          indexLabel: `SPEC. ${obj.specimen}`,
          badge: obj.type,
          metaLine: obj.label,
          dimsLine: obj.dimensions,
          showStory: true,
          naturalMedia: true,
          fromSlug: 'decor',
        })
      )
    );
    wallCount.textContent = `Showing ${list.length} of ${objects.length} specimens — ${group.label}`;
    wallGrid.querySelectorAll('.wdc-slip__img, .yw-card__img').forEach((img) => {
      img.style.width = '100%';
      img.style.height = 'auto';
    });
    try {
      refreshScrollTriggers();
    } catch {
      /* ScrollTrigger optional */
    }
  }

  const filterBtns = GROUPS.map((g, i) => {
    const count = g.ids ? g.ids.length : objects.length;
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: `wdc-filter${i === 0 ? ' is-active' : ''}`,
        'data-group-id': g.id,
        'aria-pressed': i === 0 ? 'true' : 'false',
      },
      [`${g.label} (${count})`]
    );
    btn.addEventListener('click', () => {
      activeGroup = g.id;
      filterBtns.forEach((other, j) => {
        const onNow = GROUPS[j].id === activeGroup;
        other.classList.toggle('is-active', onNow);
        other.setAttribute('aria-pressed', String(onNow));
      });
      renderLibrary();
    });
    return btn;
  });

  const libSection = createElement('section', { class: 'wdc-library yf-room--light', id: 'decor-library' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['The library · Specimens 01–09']),
          createElement('h2', { class: 'yw-title' }, ['Open the cabinet.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Every object shown in its true ratio, with dimensions and indicative price. Made to sit beside our timber, stone and paintings.',
        ]),
      ]),
      createElement('div', { class: 'wdc-filters-wrap' }, [
        createElement('div', { class: 'wdc-filters', role: 'group', 'aria-label': 'Filter Decor objects' }, filterBtns),
        wallCount,
      ]),
      wallGrid,
    ]),
  ]);
  renderLibrary();
  mainEl.appendChild(libSection);

  mountNextWorld(mainEl, 'decor');
  gentleReveal(hero, '.wdc-hero__copy > *', { y: 22, stagger: 0.06 });

  return () => cleanups.forEach((fn) => fn());
}
