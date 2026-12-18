/**
 * Yankee Furniture — Shared Footer Controller ("The Front Door")
 * Build once here, reuse on all 13 pages (01-home-index.md S6).
 * Layout: brand + Owerri coordinates | room directory | socials + back-to-top.
 * Motion: none on enter — hover states only. A door closing quietly.
 */

import { createElement, on, qs } from '@utils/dom.js';
import { NAVIGATION_GROUPS } from '@data/navigation.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { getLenis } from '@animations/scroll-animations.js';
import { prefersReducedMotion } from '@utils/device.js';

let initialized = false;
let cleanupFns = [];

/**
 * Builds the room directory (same 5 groups as the Floor Plan).
 */
function createDirectory() {
  const groupLists = NAVIGATION_GROUPS.map((group) => {
    const groupLink = createElement(
      'a',
      { href: group.url, class: 'yf-footer__group-label' },
      [`${group.index} ${group.label}`]
    );

    const subList =
      group.subLinks.length > 0
        ? createElement(
            'ul',
            { class: 'yf-footer__sub-list' },
            group.subLinks.map((sub) =>
              createElement('li', {}, [
                createElement('a', { href: sub.url, class: 'yf-footer__sub-link' }, [sub.label]),
              ])
            )
          )
        : null;

    const children = [createElement('li', {}, [groupLink])];
    if (subList) {
      children.push(createElement('li', {}, [subList]));
    }

    return createElement('ul', { class: 'yf-footer__group-list' }, children);
  });

  return createElement(
    'nav',
    { class: 'yf-footer__directory', 'aria-label': 'Room directory' },
    groupLists.map((list) => list)
  );
}

/**
 * Builds the socials list + "Back to the top" control.
 */
function createAside() {
  const socialList = createElement(
    'ul',
    { class: 'yf-footer__social-list' },
    SITE_CONFIG.socialLinks.map((social) =>
      createElement('li', {}, [
        createElement(
          'a',
          {
            href: social.url,
            class: 'yf-footer__social-link',
            rel: social.url.startsWith('http') ? 'noopener noreferrer' : undefined,
          },
          [social.label]
        ),
      ])
    )
  );

  const backTopBtn = createElement(
    'button',
    { type: 'button', class: 'yf-footer__back-top', 'data-back-to-top': 'true' },
    ['Back to the top ↑']
  );

  return createElement('div', { class: 'yf-footer__aside' }, [socialList, backTopBtn]);
}

/**
 * Renders the shared footer into the footer landmark.
 */
function renderFooter(footerEl) {
  const brand = createElement('div', { class: 'yf-footer__brand' }, [
    createElement('p', { class: 'yf-footer__brand-name' }, [SITE_CONFIG.brandName]),
    createElement('p', { class: 'yf-footer__coords yf-eyebrow' }, [
      `${SITE_CONFIG.locationLabel.split(',')[0]} · 5.4833° N, 7.0333° E`,
    ]),
  ]);

  const inner = createElement('div', { class: 'yf-footer__inner container-shell' }, [
    brand,
    createDirectory(),
    createAside(),
  ]);

  const year = new Date().getFullYear();
  const base = createElement('div', { class: 'yf-footer__base container-shell' }, [
    createElement('p', {}, [`© ${year} ${SITE_CONFIG.brandName}`]),
    createElement('p', {}, ['Piece · Place · Owerri']),
  ]);

  footerEl.appendChild(inner);
  footerEl.appendChild(base);
}

/**
 * Initializes the shared site footer landmark and renders the Front Door.
 * Idempotent — safe to call once per page lifecycle.
 */
export function initFooter() {
  if (initialized) return;

  let footer = qs('[data-component="footer"]');
  if (!footer) {
    footer = createElement('footer', {
      'data-component': 'footer',
      role: 'contentinfo',
    });
    document.body.appendChild(footer);
  }

  footer.classList.add('yf-footer');
  renderFooter(footer);

  // Back to the top — returns to S1 (the top of the house), not a generic anchor
  const backTop = qs('[data-back-to-top]', footer);
  if (backTop) {
    cleanupFns.push(
      on(backTop, 'click', () => {
        const lenis = getLenis();
        if (lenis) {
          lenis.scrollTo(0, { duration: 1.4 });
        } else {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
      })
    );
  }

  initialized = true;
}

/**
 * Cleans up footer listeners (page lifecycle teardown).
 */
export function destroyFooter() {
  cleanupFns.forEach((off) => off());
  cleanupFns = [];
  initialized = false;
}
