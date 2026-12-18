/**
 * Yankee Furniture — Full-Screen Navigation Overlay & Collapsed Slim Top Bar
 * Opens by default on load; collapses to slim top bar (MENU | Logo | CART) on CLOSE.
 */

import yfLogoUrl from '@assets/images/branding/YF-logo.svg';
import { unsplashSrcset } from '@utils/image.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { createElement, lockScroll, on, qs, unlockScroll } from '@utils/dom.js';
import { announce, createFocusTrap } from '@utils/accessibility.js';
import { resolveRoute } from '@utils/path-resolver.js';
import {
  animateDropdown,
  animatePreviewImage,
  createNavigationAnimations,
  crossfadeNavFonts,
  setInitialFontStates,
} from '@animations/navigation-animations.js';
import { setSmoothScrollPaused } from '@animations/scroll-animations.js';
import { hideCustomCursor } from '@components/shared/custom-cursor.js';
import { getPrimaryNavigationGroups } from './navigation-data.js';

let isMounted = false;
let isOpen = true;
let isAnimating = false;
let cleanupListeners = [];
let focusTrap = null;
let navAnimations = null;
let topBarEl = null;
let overlayEl = null;

/**
 * Creates a centered logo link to "/".
 */
function createLogoLink() {
  const img = createElement('img', {
    src: yfLogoUrl,
    srcset: unsplashSrcset(yfLogoUrl),
    sizes: '100vw',
    alt: SITE_CONFIG.brandName,
    class: 'yf-nav-bar__logo',
  });

  return createElement(
    'a',
    {
      href: resolveRoute('/'),
      class: 'yf-nav-bar__logo-link',
      'aria-label': SITE_CONFIG.brandName,
    },
    [img]
  );
}

/**
 * Creates the collapsed slim top bar (MENU | Logo | CART).
 */
function createCollapsedTopBar() {
  const menuBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yf-nav-bar__btn yf-nav-bar__btn--left',
      'data-nav-open': 'true',
      'aria-controls': 'fullscreen-navigation',
      'aria-expanded': 'true',
    },
    ['MENU']
  );

  const cartBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yf-nav-bar__btn yf-nav-bar__btn--right',
      'data-nav-cart': 'true',
    },
    ['CART']
  );

  return createElement(
    'header',
    {
      class: 'yf-topbar',
      'data-component': 'nav-topbar',
      hidden: true,
    },
    [menuBtn, createLogoLink(), cartBtn]
  );
}

/**
 * Builds the 2x2 dot grid icon for the bottom-left INDEX marker.
 */
function createDotsIcon() {
  const dots = Array.from({ length: 4 }, () =>
    createElement('span', { class: 'yf-nav-bottom__dot', 'aria-hidden': 'true' })
  );
  return createElement('span', { class: 'yf-nav-bottom__dots', 'aria-hidden': 'true' }, dots);
}

/**
 * Builds the fullscreen navigation overlay matching the reference layout.
 */
function createOverlayElement() {
  const groups = getPrimaryNavigationGroups();
  const initialPreview =
    groups.find((g) => g.id === 'collections') || groups[0];

  const closeBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yf-nav-bar__btn yf-nav-bar__btn--left',
      'data-nav-close': 'true',
      'aria-controls': 'fullscreen-navigation',
      'aria-expanded': 'true',
    },
    ['CLOSE']
  );

  const cartBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yf-nav-bar__btn yf-nav-bar__btn--right',
      'data-nav-cart': 'true',
    },
    ['CART']
  );

  const topBar = createElement('div', { class: 'yf-nav-bar' }, [
    closeBtn,
    createLogoLink(),
    cartBtn,
  ]);

  const listItems = groups.map((group) => {
    const hasDropdown = group.subLinks.length > 0;

    const indexEl = createElement(
      'span',
      { class: 'yf-nav-item__index', 'aria-hidden': 'true' },
      [group.index]
    );

    const sansSpan = createElement(
      'span',
      { class: 'yf-nav-item__label yf-nav-item__label--sans' },
      [group.label]
    );

    const serifSpan = createElement(
      'span',
      { class: 'yf-nav-item__label yf-nav-item__label--serif', 'aria-hidden': 'true' },
      [group.label]
    );

    const linkAttrs = {
      href: group.href,
      class: 'yf-nav-item__link',
      'data-nav-id': group.id,
    };
    if (group.isActive) {
      linkAttrs['aria-current'] = 'page';
    }

    const mainLink = createElement('a', linkAttrs, [sansSpan, serifSpan]);
    const maskChildren = [mainLink];

    let subListWrap = null;
    if (hasDropdown) {
      const submenuId = `nav-submenu-${group.id}`;
      const icon = createElement('i', {
        class: SITE_CONFIG.icons.chevronDown,
        'aria-hidden': 'true',
      });
      const toggleBtn = createElement(
        'button',
        {
          type: 'button',
          class: 'yf-nav-item__toggle',
          'data-dropdown-toggle': group.id,
          'aria-expanded': 'false',
          'aria-controls': submenuId,
          'aria-label': `Toggle ${group.label} submenu`,
        },
        [icon]
      );
      maskChildren.push(toggleBtn);

      const subList = createElement(
        'ul',
        { class: 'yf-nav-sublist', role: 'list' },
        group.subLinks.map((sub) => {
          const subAttrs = {
            href: sub.href,
            class: 'yf-nav-sublist__link',
          };
          if (sub.isActive) {
            subAttrs['aria-current'] = 'page';
          }
          return createElement('li', {}, [createElement('a', subAttrs, [sub.label])]);
        })
      );

      subListWrap = createElement(
        'div',
        {
          id: submenuId,
          class: 'yf-nav-sublist-wrap',
          'data-dropdown-panel': group.id,
          hidden: true,
        },
        [subList]
      );
    }

    const maskEl = createElement('div', { class: 'yf-nav-item__mask' }, maskChildren);
    const rowEl = createElement('div', { class: 'yf-nav-item__row' }, [indexEl, maskEl]);

    const itemChildren = [rowEl];
    if (subListWrap) itemChildren.push(subListWrap);

    return createElement(
      'li',
      {
        class: 'yf-nav-item',
        'data-nav-item': group.id,
        'data-initial-font': group.initialFont,
        'data-preview-src': group.previewImage,
        'data-preview-alt': group.previewAlt,
      },
      itemChildren
    );
  });

  const navList = createElement('ul', { class: 'yf-nav-list', role: 'list' }, listItems);

  const previewImg = createElement('img', {
    src: initialPreview.previewImage,
    srcset: unsplashSrcset(initialPreview.previewImage),
    sizes: '100vw',
    alt: initialPreview.previewAlt,
    class: 'yf-nav-visual__img',
    'data-active-src': initialPreview.previewImage,
    loading: 'eager',
  });

  const visualWrap = createElement('div', { class: 'yf-nav-visual' }, [previewImg]);
  const mainSection = createElement('div', { class: 'yf-nav-main' }, [navList, visualWrap]);

  const bottomLeft = createElement('div', { class: 'yf-nav-bottom__left' }, [
    createDotsIcon(),
    createElement('span', {}, ['INDEX']),
  ]);

  const bottomCenter = createElement('span', { class: 'yf-nav-bottom__center' }, [
    SITE_CONFIG.locationLabel,
  ]);

  const bottomRight = createElement(
    'div',
    { class: 'yf-nav-bottom__right' },
    SITE_CONFIG.socialLinks.map((social) =>
      createElement(
        'a',
        {
          href: social.url,
          class: 'yf-nav-bottom__link',
        },
        [social.label]
      )
    )
  );

  const bottomBar = createElement('div', { class: 'yf-nav-bottom' }, [
    bottomLeft,
    bottomCenter,
    bottomRight,
  ]);

  const frame = createElement('div', { class: 'yf-nav-overlay__frame' }, [
    topBar,
    mainSection,
    bottomBar,
  ]);

  return createElement(
    'nav',
    {
      id: 'fullscreen-navigation',
      class: 'yf-nav-overlay',
      'data-component': 'fullscreen-navigation',
      'aria-label': 'Primary Navigation',
      'aria-hidden': 'false',
    },
    [frame]
  );
}

function syncToggleAria(expanded) {
  qs('[data-nav-open]')?.setAttribute('aria-expanded', String(expanded));
  qs('[data-nav-close]')?.setAttribute('aria-expanded', String(expanded));
}

/**
 * Opens the fullscreen navigation overlay and locks background scroll.
 */
export function openFullscreenNavigation() {
  if (isOpen || isAnimating || !overlayEl || !topBarEl) return;

  isAnimating = true;
  isOpen = true;
  topBarEl.hidden = true;
  overlayEl.hidden = false;
  overlayEl.setAttribute('aria-hidden', 'false');
  syncToggleAria(true);

  lockScroll();
  setSmoothScrollPaused(true);
  document.body.dataset.navState = 'open';

  navAnimations?.open(() => {
    isAnimating = false;
    focusTrap?.activate();
    announce('Navigation menu opened');
  });
}

/**
 * Collapses the fullscreen navigation overlay into the slim black top bar.
 */
export function closeFullscreenNavigation() {
  if (!isOpen || isAnimating || !overlayEl || !topBarEl) return;

  isAnimating = true;
  isOpen = false;
  focusTrap?.deactivate();
  hideCustomCursor();
  syncToggleAria(false);
  document.body.dataset.navState = 'closed';

  navAnimations?.close(() => {
    overlayEl.setAttribute('aria-hidden', 'true');
    overlayEl.hidden = true;
    topBarEl.hidden = false;
    // Re-evaluate scroll state now that the topbar is visible again
    const heroEl = document.querySelector('[data-component="mansion-hero"]');
    const threshold = heroEl ? heroEl.offsetHeight * 0.92 : window.innerHeight * 0.85;
    topBarEl.classList.toggle('is-scrolled', window.scrollY > threshold);
    unlockScroll();
    setSmoothScrollPaused(false);
    isAnimating = false;
    qs('[data-nav-open]')?.focus();
    announce('Navigation menu closed');
  });
}

/**
 * Toggles the fullscreen navigation overlay.
 */
export function toggleFullscreenNavigation() {
  if (isOpen) {
    closeFullscreenNavigation();
  } else {
    openFullscreenNavigation();
  }
}

/**
 * Initializes the navigation overlay and collapsed slim top bar.
 * @param {{ startOpen?: boolean }} [options={}]
 */
export function initFullscreenNavigation(options = {}) {
  if (isMounted) return;

  const { startOpen = true } = options;

  topBarEl = createCollapsedTopBar();
  overlayEl = createOverlayElement();

  document.body.prepend(overlayEl);
  document.body.prepend(topBarEl);

  const itemEls = Array.from(overlayEl.querySelectorAll('.yf-nav-item'));
  const previewImg = overlayEl.querySelector('.yf-nav-visual__img');

  setInitialFontStates(itemEls);
  navAnimations = createNavigationAnimations(overlayEl);
  focusTrap = createFocusTrap(overlayEl, {
    onEscape: closeFullscreenNavigation,
  });

  if (startOpen) {
    isOpen = true;
    topBarEl.hidden = true;
    overlayEl.hidden = false;
    overlayEl.setAttribute('aria-hidden', 'false');
    document.body.dataset.navState = 'open';
    syncToggleAria(true);
    lockScroll();
    setSmoothScrollPaused(true);
    navAnimations.open(() => {
      focusTrap?.activate({ focusInitial: false });
    });
  } else {
    isOpen = false;
    topBarEl.hidden = false;
    overlayEl.hidden = true;
    overlayEl.setAttribute('aria-hidden', 'true');
    document.body.dataset.navState = 'closed';
    syncToggleAria(false);
  }

  const closeBtn = overlayEl.querySelector('[data-nav-close]');
  const openBtn = topBarEl.querySelector('[data-nav-open]');

  if (closeBtn) {
    cleanupListeners.push(on(closeBtn, 'click', closeFullscreenNavigation));
  }
  if (openBtn) {
    cleanupListeners.push(on(openBtn, 'click', openFullscreenNavigation));
  }

  // Hover / focus crossfade to serif + preview image swap
  itemEls.forEach((itemEl) => {
    const linkEl = itemEl.querySelector('.yf-nav-item__link');
    const toggleBtn = itemEl.querySelector('[data-dropdown-toggle]');
    const panelEl = itemEl.querySelector('[data-dropdown-panel]');

    const activateItemStyle = () => {
      crossfadeNavFonts(itemEls, itemEl);
      animatePreviewImage(previewImg, itemEl.dataset.previewSrc, itemEl.dataset.previewAlt);
    };

    if (linkEl) {
      cleanupListeners.push(on(linkEl, 'pointerenter', activateItemStyle));
      cleanupListeners.push(on(linkEl, 'focus', activateItemStyle));
      cleanupListeners.push(on(linkEl, 'touchstart', activateItemStyle, { passive: true }));
    }

    if (toggleBtn && panelEl) {
      cleanupListeners.push(
        on(toggleBtn, 'click', () => {
          const nextExpanded = toggleBtn.getAttribute('aria-expanded') !== 'true';
          toggleBtn.setAttribute('aria-expanded', String(nextExpanded));
          activateItemStyle();
          animateDropdown(panelEl, nextExpanded);
        })
      );
    }
  });

  // Scroll watcher: add glassmorphism once the user scrolls past the hero section
  const updateTopbarScroll = () => {
    if (!topBarEl || topBarEl.hidden) return;
    const heroEl = document.querySelector('[data-component="mansion-hero"]');
    const threshold = heroEl ? heroEl.offsetHeight * 0.92 : window.innerHeight * 0.85;
    topBarEl.classList.toggle('is-scrolled', window.scrollY > threshold);
  };

  const onScroll = () => updateTopbarScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  updateTopbarScroll();
  cleanupListeners.push(() => window.removeEventListener('scroll', onScroll));

  isMounted = true;
}

/**
 * Cleans up fullscreen navigation listeners, focus traps, and GSAP timelines.
 */
export function destroyFullscreenNavigation() {
  cleanupListeners.forEach((off) => off());
  cleanupListeners = [];
  focusTrap?.deactivate();
  focusTrap = null;
  navAnimations?.destroy();
  navAnimations = null;
  unlockScroll();
  isMounted = false;
}
