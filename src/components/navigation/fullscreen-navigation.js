/**
 * Yankee Furniture — Full-Screen Navigation Overlay & Collapsed Slim Top Bar
 * Opens by default on load; collapses to slim top bar (MENU | Logo | ENQUIRE) on CLOSE.
 */

import yfLogoUrl from '@assets/images/branding/YF-logo.svg';
import { SITE_CONFIG } from '@data/site-config.js';
import { createElement, lockScroll, on, qs, unlockScroll } from '@utils/dom.js';
import { announce, createFocusTrap } from '@utils/accessibility.js';
import { resolveRoute } from '@utils/path-resolver.js';
import {
  animateDropdown,
  animatePreviewImage,
  swapNavPreview,
  createNavigationAnimations,
  crossfadeNavFonts,
  setInitialFontStates,
} from '@animations/navigation-animations.js';
import { setSmoothScrollPaused } from '@animations/scroll-animations.js';
import { hideCustomCursor } from '@components/shared/custom-cursor.js';
import { getPrimaryNavigationGroups } from './navigation-data.js';

let isMounted = false;
let isOpen = true;
let initialNavPreview = null;
let isAnimating = false;
let cleanupListeners = [];
let focusTrap = null;
let navAnimations = null;
let topBarEl = null;
let overlayEl = null;

/**
 * Session flag set the moment a menu link is used. It tells the next page that
 * the visitor already chose a destination, so the overlay must stay collapsed
 * there instead of re-opening itself on load.
 */
const NAV_COLLAPSED_KEY = 'yf-nav-collapsed';

/**
 * Creates a centered logo + bold brand wordmark link to "/".
 */
function createLogoLink() {
  const img = createElement('img', {
    src: yfLogoUrl,
    width: 1269,
    height: 1240,
    alt: '',
    'aria-hidden': 'true',
    class: 'yf-nav-bar__logo',
  });

  const brandText = createElement(
    'span',
    { class: 'yf-nav-bar__brand-name' },
    ['Yankee Furniture']
  );

  return createElement(
    'a',
    {
      href: resolveRoute('/'),
      class: 'yf-nav-bar__logo-link',
      'aria-label': SITE_CONFIG.brandName,
    },
    [img, brandText]
  );
}

/**
 * Creates the right-hand enquiry link (replaces the old bag/cart affordance).
 * A plain /contact/ drop-in lets the visitor patch a line on arrival.
 */
function createEnquiryLink() {
  return createElement(
    'a',
    {
      href: resolveRoute('/contact/'),
      class: 'yf-nav-bar__btn yf-nav-bar__btn--right yf-nav-bar__enquire',
      'data-nav-enquire': 'true',
    },
    ['ENQUIRE']
  );
}

/**
 * Creates the collapsed slim top bar (MENU | Logo | ENQUIRE).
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

  return createElement(
    'header',
    {
      class: 'yf-topbar',
      'data-component': 'nav-topbar',
      hidden: true,
    },
    [menuBtn, createLogoLink(), createEnquiryLink()]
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
  initialNavPreview = initialPreview;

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

  const topBar = createElement('div', { class: 'yf-nav-bar' }, [
    closeBtn,
    createLogoLink(),
    createEnquiryLink(),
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
          if (sub.previewImage) {
            subAttrs['data-preview-src'] = sub.previewImage;
            subAttrs['data-preview-alt'] = sub.previewAlt || sub.label;
          }
          if (sub.previewFit) subAttrs['data-preview-fit'] = sub.previewFit;
          const subKids = sub.index
            ? [
                createElement('span', { class: 'yf-nav-sublist__index', 'aria-hidden': 'true' }, [sub.index]),
                createElement('span', { class: 'yf-nav-sublist__label' }, [sub.label]),
              ]
            : [sub.label];
          return createElement('li', {}, [createElement('a', subAttrs, subKids)]);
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

  // Nav previews lazy-load off the initial page load and inside the hidden overlay:
  // src is set only when the navigation overlay is first opened.
  const previewImg = createElement('img', {
    alt: initialPreview.previewAlt || '',
    class: 'yf-nav-visual__img',
    loading: 'lazy',
    decoding: 'async',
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

  const validSocials = SITE_CONFIG.socialLinks.filter((social) => social.url && social.url !== '#');
  const bottomRight = createElement(
    'div',
    { class: 'yf-nav-bottom__right' },
    validSocials.length
      ? validSocials.map((social) =>
          createElement(
            'a',
            {
              href: social.url,
              class: 'yf-nav-bottom__link',
            },
            [social.label]
          )
        )
      : [
          createElement(
            'a',
            { href: resolveRoute('/collections/paintings/'), class: 'yf-nav-bottom__link' },
            ['THE SALON']
          ),
        ]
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

  // Load the first preview frame lazily now (overlay is about to become visible)
  const firstPreviewImg = overlayEl?.querySelector('.yf-nav-visual__img');
  const firstSrc = initialNavPreview?.previewImage;
  if (firstPreviewImg && firstSrc) {
    swapNavPreview(firstPreviewImg, firstSrc, initialNavPreview?.previewAlt || '');
    firstPreviewImg.dataset.activeSrc = firstSrc;
  }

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
    // Re-evaluate glassmorphism scroll state now that the topbar is visible again
    const heroEl = document.querySelector(
      '[data-component="mansion-hero"], [data-component="gallery-marquee-hero"]'
    );
    if (heroEl) {
      const heroBounds = (heroEl.closest('.pin-spacer') || heroEl).getBoundingClientRect();
      topBarEl.classList.toggle('is-scrolled', heroBounds.bottom <= 80);
    } else {
      topBarEl.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.2);
    }
    unlockScroll();
    setSmoothScrollPaused(false);
    isAnimating = false;
    qs('[data-nav-open]')?.focus();
    announce('Navigation menu closed');
  });
}

/**
 * Collapses the overlay silently while the WebGL liquid transition holds full
 * viewport cover. Does NOT unlock scroll or resume Lenis — Barba owns scroll
 * locking for the remainder of the transition.
 */
export function forceCloseNavigationForTransition() {
  if (!overlayEl || !topBarEl) return;
  navAnimations?.destroy?.();
  isAnimating = false;
  isOpen = false;
  focusTrap?.deactivate();
  hideCustomCursor();
  syncToggleAria(false);
  document.body.dataset.navState = 'closed';
  overlayEl.setAttribute('aria-hidden', 'true');
  overlayEl.hidden = true;
  topBarEl.hidden = false;
  topBarEl.classList.toggle('is-scrolled', false);
  try {
    sessionStorage.removeItem(NAV_COLLAPSED_KEY);
  } catch {
    /* unavailable */
  }
}

/**
 * Collapses the overlay because the visitor picked a destination in the menu.
 * For Barba-managed intra-site navigations, Barba's liquid distortion melts
 * the open menu directly into the incoming page and calls
 * forceCloseNavigationForTransition() once the screen is covered — so we only
 * fall back to the standalone close tween for external / prevented links.
 */
function collapseForNavigation(linkEl) {
  try {
    sessionStorage.setItem(NAV_COLLAPSED_KEY, '1');
  } catch (error) {
    /* Storage can be unavailable (private mode) — fallback still works. */
  }

  const href = linkEl?.getAttribute?.('href') || '';
  const isBarbaManaged =
    linkEl &&
    !linkEl.hasAttribute('data-barba-prevent') &&
    !linkEl.hasAttribute('target') &&
    href &&
    !href.startsWith('#') &&
    !href.startsWith('http') &&
    !href.startsWith('mailto:') &&
    !href.startsWith('tel:');

  if (isBarbaManaged) {
    // Let Barba melt the menu overlay directly into the next page seamlessly.
    return;
  }

  closeFullscreenNavigation();
}

/**
 * Initializes the navigation overlay and collapsed slim top bar.
 * @param {{ startOpen?: boolean }} [options={}]
 */
export function initFullscreenNavigation(options = {}) {
  if (isMounted) return;

  let { startOpen = true } = options;

  // Arriving from the menu itself: the visitor already picked a page, so the
  // overlay stays collapsed instead of covering the content they asked for.
  try {
    if (sessionStorage.getItem(NAV_COLLAPSED_KEY) === '1') {
      sessionStorage.removeItem(NAV_COLLAPSED_KEY);
      startOpen = false;
    }
  } catch (error) {
    /* Storage unavailable — fall back to the page default. */
  }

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

  // Every internal link in the menu (primary items, sublinks, brand mark, enquire)
  // collapses the overlay immediately before navigation so CLOSE is never required.
  Array.from(
    overlayEl.querySelectorAll('a[href]:not([href^="http"]):not([href^="mailto:"]):not([href^="tel:"])')
  ).forEach((linkEl) => {
    cleanupListeners.push(on(linkEl, 'click', () => {
      const href = linkEl.getAttribute('href') || '';
      if (!href || href === '#') return;
      collapseForNavigation(linkEl);
    }));
  });

  // Ensure bfcache (Back/Forward) restores cleanly with the overlay collapsed
  const onPageShow = (event) => {
    if (event.persisted && isOpen) {
      isOpen = false;
      isAnimating = false;
      focusTrap?.deactivate();
      overlayEl.setAttribute('aria-hidden', 'true');
      overlayEl.hidden = true;
      topBarEl.hidden = false;
      document.body.dataset.navState = 'closed';
      syncToggleAria(false);
      unlockScroll();
      setSmoothScrollPaused(false);
    }
  };
  window.addEventListener('pageshow', onPageShow);
  cleanupListeners.push(() => window.removeEventListener('pageshow', onPageShow));

  // Hover / focus crossfade to serif + preview image swap
  itemEls.forEach((itemEl) => {
    const linkEl = itemEl.querySelector('.yf-nav-item__link');
    const toggleBtn = itemEl.querySelector('[data-dropdown-toggle]');
    const panelEl = itemEl.querySelector('[data-dropdown-panel]');

    const navVisual = previewImg?.closest('.yf-nav-visual');

    const activateItemStyle = () => {
      crossfadeNavFonts(itemEls, itemEl);
      navVisual?.classList.remove('is-art-preview');
      animatePreviewImage(previewImg, itemEl.dataset.previewSrc, itemEl.dataset.previewAlt);
    };

    if (linkEl) {
      cleanupListeners.push(on(linkEl, 'pointerenter', activateItemStyle));
      cleanupListeners.push(on(linkEl, 'focus', activateItemStyle));
      cleanupListeners.push(on(linkEl, 'touchstart', activateItemStyle, { passive: true }));
    }

    itemEl.querySelectorAll('.yf-nav-sublist__link').forEach((subLinkEl) => {
      const activateSubPreview = () => {
        crossfadeNavFonts(itemEls, itemEl);
        const src = subLinkEl.dataset.previewSrc || itemEl.dataset.previewSrc;
        const alt = subLinkEl.dataset.previewAlt || itemEl.dataset.previewAlt;
        const isArt = subLinkEl.dataset.previewFit === 'contain';
        navVisual?.classList.toggle('is-art-preview', isArt);
        animatePreviewImage(previewImg, src, alt);
      };
      cleanupListeners.push(on(subLinkEl, 'pointerenter', activateSubPreview));
      cleanupListeners.push(on(subLinkEl, 'focus', activateSubPreview));
      cleanupListeners.push(on(subLinkEl, 'touchstart', activateSubPreview, { passive: true }));
    });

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

  // Scroll watcher: enable glassmorphism once the user scrolls past the hero section
  const updateTopbarScroll = () => {
    if (!topBarEl || topBarEl.hidden) return;
    const heroEl = document.querySelector(
      '[data-component="mansion-hero"], [data-component="gallery-marquee-hero"]'
    );
    if (heroEl) {
      const heroBounds = (heroEl.closest('.pin-spacer') || heroEl).getBoundingClientRect();
      topBarEl.classList.toggle('is-scrolled', heroBounds.bottom <= 80);
    } else {
      topBarEl.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.2);
    }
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
