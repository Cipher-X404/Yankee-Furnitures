/**
 * Yankee Furniture — Saved Pieces Counter & Drawer
 * Fixed corner widget (bottom-right) showing how many pieces are saved,
 * and a quiet drawer listing them. Persistence lives in @utils/wishlist.js.
 * Self-registers a pagehide teardown, consistent with footer/navigation modules.
 */

import { createElement, on } from '@utils/dom.js';
import { getWishlist, removeWishlistItem, clearWishlist, WISHLIST_EVENT } from '@utils/wishlist.js';
import { formatNaira } from '@utils/format.js';
import { resolveRoute } from '@utils/path-resolver.js';

let initialized = false;
let destroy = () => {};

export function initWishlistCounter() {
  if (initialized) return () => {};
  if (document.querySelector('.yf-wishlist')) return () => {};

  initialized = true;

  const toggleBtn = createElement('button', {
    type: 'button',
    class: 'yf-wishlist__pill',
    'aria-expanded': 'false',
    'aria-controls': 'yf-wishlist-drawer',
    'aria-label': 'Open saved pieces',
  }, [
    createElement('i', { class: 'ri-bookmark-line', 'aria-hidden': 'true' }),
    createElement('span', { class: 'yf-wishlist__label' }, ['Saved']),
    createElement('span', { class: 'yf-wishlist__count' }, ['0']),
  ]);

  const count = toggleBtn.querySelector('.yf-wishlist__count');
  const label = toggleBtn.querySelector('.yf-wishlist__label');

  const list = createElement('ul', { class: 'yf-wishlist__list' });
  const empty = createElement('p', { class: 'yf-wishlist__empty' }, [
    'Nothing saved yet. Tap the bookmark on any piece — your saved set stays with you.',
  ]);
  const footerBar = createElement('div', { class: 'yf-wishlist__footer' }, [
    createElement('a', {
      href: resolveRoute('/gallery/'),
      class: 'yf-wishlist__browse',
      'data-cursor-text': 'VIEW',
    }, ['Browse the archive']),
    createElement('button', { type: 'button', class: 'yf-wishlist__clear', 'aria-label': 'Clear saved pieces' }, [
      'Clear all',
    ]),
  ]);

  const drawer = createElement('div', {
    class: 'yf-wishlist__drawer',
    id: 'yf-wishlist-drawer',
    role: 'dialog',
    'aria-label': 'Saved pieces',
    'aria-hidden': 'true',
    hidden: true,
  }, [
    createElement('div', { class: 'yf-wishlist__head' }, [
      createElement('p', { class: 'yf-wishlist__title' }, ['Saved pieces']),
      createElement('button', { type: 'button', class: 'yf-wishlist__close', 'aria-label': 'Close saved pieces' }, [
        createElement('i', { class: 'ri-close-line', 'aria-hidden': 'true' }),
      ]),
    ]),
    createElement('div', { class: 'yf-wishlist__body' }, [list, empty]),
    footerBar,
  ]);

  const root = createElement('div', { class: 'yf-wishlist' }, [drawer, toggleBtn]);
  document.body.appendChild(root);

  const offs = [];
  let isOpen = false;

  function render() {
    const items = getWishlist();
    const n = items.length;
    count.textContent = String(n);
    label.textContent = n === 1 ? 'Piece saved' : 'Saved pieces';
    toggleBtn.setAttribute('aria-label', n === 0 ? 'Saved pieces (empty)' : `Saved pieces (${n})`);

    list.replaceChildren(...items.map((item) => {
      const thumb = item.image
        ? createElement('img', { src: item.image, alt: item.alt || item.name, class: 'yf-wishlist__thumb', loading: 'lazy' })
        : null;
      const row = createElement('li', { class: 'yf-wishlist__item' }, [
        createElement('a', {
          href: resolveRoute(item.url || '/gallery/'),
          class: 'yf-wishlist__link',
        }, [
          thumb ? createElement('span', { class: 'yf-wishlist__thumb-wrap' }, [thumb]) : null,
          createElement('span', { class: 'yf-wishlist__info' }, [
            createElement('span', { class: 'yf-wishlist__name' }, [item.name]),
            createElement('span', { class: 'yf-wishlist__meta' }, [
              [item.roomLabel, item.price != null ? `${item.priceNote || 'From'} ${formatNaira(item.price)}` : ''].filter(Boolean).join(' · '),
            ]),
          ]),
        ]),
        createElement('button', {
          type: 'button',
          class: 'yf-wishlist__remove',
          'aria-label': `Remove ${item.name} from saved pieces`,
          'data-wishlist-remove': item.key,
        }, [createElement('i', { class: 'ri-close-line', 'aria-hidden': 'true' })]),
      ]);
      return row;
    }));

    empty.hidden = n > 0;
    list.hidden = n === 0;
    footerBar.hidden = n === 0;
    footerBar.querySelectorAll('.yf-wishlist__clear').forEach((btn) => {
      btn.hidden = n === 0;
    });
  }

  function setOpen(open) {
    isOpen = open;
    root.classList.toggle('is-open', open);
    drawer.hidden = !open;
    drawer.setAttribute('aria-hidden', String(!open));
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Close saved pieces' : (getWishlist().length === 0 ? 'Saved pieces (empty)' : `Saved pieces (${getWishlist().length})`));
    if (open) {
      const firstClose = drawer.querySelector('.yf-wishlist__close');
      firstClose?.focus();
    } else {
      toggleBtn.focus();
    }
  }

  // Drawer body clicks: remove an item, or clear all
  offs.push(on(drawer, 'click', (e) => {
    const removeBtn = e.target.closest('[data-wishlist-remove]');
    if (removeBtn) {
      removeWishlistItem(removeBtn.dataset.wishlistRemove);
      return;
    }
    if (e.target.closest('.yf-wishlist__clear')) {
      clearWishlist();
      return;
    }
    if (e.target.closest('.yf-wishlist__close')) setOpen(false);
  }));

  offs.push(on(toggleBtn, 'click', () => setOpen(!isOpen)));

  offs.push(on(window, 'keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  }));

  offs.push(on(window, WISHLIST_EVENT, render));
  offs.push(on(window, 'pagehide', teardown, { once: true }));

  function teardown() {
    offs.forEach((off) => off?.());
    initialized = false;
    root.remove();
  }

  render();
  destroy = teardown;

  return () => teardown();
}

function destroyWishlistCounter() {
  destroy();
}

/** Cleanup hook — also wired to pagehide inside initWishlistCounter. */
export function pagehideWishlistCounter() {
  destroyWishlistCounter();
}
