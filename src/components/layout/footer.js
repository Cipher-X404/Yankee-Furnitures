/**
 * Yankee Furniture — Monumental Shared Footer ("YANKEE")
 * Recreated from the reference composition:
 *   - Edge-to-edge cream uppercase "YANKEE" wordmark with YF logo hallmark at top right
 *   - 5-column photographic navigation strip (ABOUT | COLLECTIONS | LIGHTING | SHOWROOM | CONTACT)
 *   - Hairline divider + bottom metadata strip with live Owerri time, socials & Back to Top
 *
 * Animations (ANIMATIONS.md — ALWAYS ACTIVE, never once-only):
 *   - Split Text Reveal (§4.1) on Y-A-N-K-E-E letters (toggleActions: play reverse play reverse)
 *   - Scroll-scrubbed Letter Spacing settle (§4.5) + YF hallmark gentle rotation
 *   - Clip-Path Image Reveal (§3.1) + Grayscale-to-Color (§3.10) + scrubbed parallax on the 5 tiles
 *   - Text Cursor (§1, data-cursor-text="OPEN") on photo tiles + Magnetic Cursor (§1) on links
 *   - Interactive letter hover lift + live ticking Owerri (WAT) clock
 */

import yfLogoUrl from '@assets/images/branding/YF-logo.svg';
import { createElement, on, qs } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { getLenis } from '@animations/scroll-animations.js';
import { initGSAP, gsap, registerAnimationContext } from '@animations/gsap-config.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { prefersReducedMotion } from '@utils/device.js';

let initialized = false;
let cleanupFns = [];
let footerCtx = null;
let clockInterval = null;

const FOOTER_TILES = [
  {
    label: 'ABOUT',
    url: '/about/',
    image:
      'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=900&q=80',
    alt: 'Hand-finished lounge chair inside the Yankee Furniture studio',
  },
  {
    label: 'COLLECTIONS',
    url: '/collections/',
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
    alt: 'Luxury deep velvet sofa from the Yankee Furniture collection',
  },
  {
    label: 'LIGHTING',
    url: '/collections/lighting/',
    image:
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80',
    alt: 'Architectural pendant lamp casting warm ambient light',
  },
  {
    label: 'SHOWROOM',
    url: '/gallery/showroom/',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
    alt: 'Yankee Furniture showroom interior in Owerri at dusk',
  },
  {
    label: 'CONTACT',
    url: '/contact/',
    image:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80',
    alt: 'Solid oak dining table ready for a private consultation',
  },
];

/**
 * Ensures Anton & Syne bold weights are loaded on every MPA page.
 */
function ensureFooterFont() {
  if (document.querySelector('link[data-yf-anton-font]')) return;
  const link = createElement('link', {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Anton&family=Syne:wght@700&display=swap',
    'data-yf-anton-font': 'true',
  });
  document.head.appendChild(link);
}

/**
 * Returns formatted current time in Owerri, Nigeria (Africa/Lagos, WAT).
 */
function getOwerriTimeLabel() {
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
    return `OWERRI ${formatted} WAT`;
  } catch {
    return 'OWERRI, NG';
  }
}

/**
 * Builds the monumental "YANKEE" wordmark with YF logo hallmark at the top right corner.
 */
function createWordmark() {
  const letters = 'YANKEE'.split('').map((char, idx) =>
    createElement(
      'span',
      {
        class: 'yff-wordmark__char-mask',
        'data-char-index': String(idx),
      },
      [createElement('span', { class: 'yff-wordmark__char' }, [char])]
    )
  );

  const logoMark = createElement('img', {
    src: yfLogoUrl,
    alt: `${SITE_CONFIG.shortBrandName} emblem`,
    class: 'yff-wordmark__logo',
    loading: 'eager',
  });

  const hallmarkBadge = createElement(
    'a',
    {
      href: resolveRoute('/'),
      class: 'yff-wordmark__hallmark',
      'aria-label': `Return to ${SITE_CONFIG.shortBrandName} home`,
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.3',
    },
    [logoMark]
  );

  const heading = createElement(
    'div',
    { class: 'yff-wordmark__text', 'aria-label': 'Yankee' },
    letters
  );

  return createElement('div', { class: 'yff-wordmark' }, [heading, hallmarkBadge]);
}

/**
 * Builds the 5-column photographic navigation strip matching the reference screenshot.
 */
function createTileStrip() {
  const tiles = FOOTER_TILES.map((tile) => {
    const img = createElement('img', {
      src: tile.image,
      alt: tile.alt,
      class: 'yff-tile__img',
      loading: 'lazy',
      decoding: 'async',
    });

    const tint = createElement('span', { class: 'yff-tile__tint', 'aria-hidden': 'true' });

    const label = createElement('span', { class: 'yff-tile__label' }, [
      createElement('span', { class: 'yff-tile__label-inner' }, [tile.label]),
    ]);

    return createElement(
      'a',
      {
        href: resolveRoute(tile.url),
        class: 'yff-tile',
        'data-cursor-text': 'OPEN',
        'aria-label': `${tile.label} — visit ${tile.label.toLowerCase()} page`,
      },
      [img, tint, label]
    );
  });

  return createElement('nav', { class: 'yff-tiles', 'aria-label': 'Footer sections' }, tiles);
}

/**
 * Builds the hairline-ruled bottom metadata strip (socials + live clock + legal statement).
 */
function createBottomBar() {
  const socialLinks = SITE_CONFIG.socialLinks.map((social) =>
    createElement(
      'a',
      {
        href: social.url,
        class: 'yff-base__link',
        rel: social.url.startsWith('http') ? 'noopener noreferrer' : undefined,
        'data-cursor-magnetic': 'true',
        'data-magnetic-strength': '0.2',
      },
      [social.label]
    )
  );

  const clockEl = createElement('span', { class: 'yff-base__clock', 'data-owerri-clock': 'true' }, [
    getOwerriTimeLabel(),
  ]);

  const backTopBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yff-base__link yff-base__top',
      'data-back-to-top': 'true',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.2',
    },
    ['TOP ↑']
  );

  const leftGroup = createElement('div', { class: 'yff-base__left' }, [
    ...socialLinks,
    clockEl,
    backTopBtn,
  ]);

  const year = new Date().getFullYear();
  const legal = createElement('p', { class: 'yff-base__legal' }, [
    'HANDCRAFTED LUXURY FURNITURE & BESPOKE INTERIORS · OWERRI, NG  ',
    createElement('strong', { class: 'yff-base__brand' }, ['YANKEE FURNITURE®']),
    `  ALL RIGHTS RESERVED.${year}`,
  ]);

  return createElement('div', { class: 'yff-base' }, [leftGroup, legal]);
}

/**
 * Wires always-active ScrollTrigger & interactive hover choreography for the footer.
 */
function initFooterAnimations(footerEl) {
  initGSAP();

  const chars = Array.from(footerEl.querySelectorAll('.yff-wordmark__char'));
  const wordmarkText = footerEl.querySelector('.yff-wordmark__text');
  const hallmark = footerEl.querySelector('.yff-wordmark__hallmark');
  const logoImg = footerEl.querySelector('.yff-wordmark__logo');
  const tiles = Array.from(footerEl.querySelectorAll('.yff-tile'));
  const tileImgs = Array.from(footerEl.querySelectorAll('.yff-tile__img'));
  const tileLabels = Array.from(footerEl.querySelectorAll('.yff-tile__label-inner'));
  const baseBar = footerEl.querySelector('.yff-base');

  withMotionGuard(
    () => {
      footerCtx = registerAnimationContext(() => {
        // Initial rest states for always-replayable ScrollTrigger reveal
        gsap.set(chars, { yPercent: 108, opacity: 0.15 });
        gsap.set(hallmark, { scale: 0.65, opacity: 0, rotate: -18 });
        gsap.set(tiles, { clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.set(tileLabels, { yPercent: 115, opacity: 0 });
        gsap.set(baseBar, { opacity: 0, y: 14 });

        // Main reveal timeline — replays cleanly every time you scroll into the footer,
        // and stays 100% visible while resting at the bottom of the page
        gsap
          .timeline({
            scrollTrigger: {
              trigger: footerEl,
              start: 'top 92%',
              toggleActions: 'play none none reset',
            },
          })
          .to(
            chars,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.8,
              stagger: 0.055,
              ease: 'power3.out',
            },
            0
          )
          .to(
            hallmark,
            {
              scale: 1,
              opacity: 1,
              rotate: 0,
              duration: 0.75,
              ease: 'back.out(1.4)',
            },
            0.22
          )
          .to(
            tiles,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.85,
              stagger: 0.075,
              ease: 'power3.out',
            },
            0.18
          )
          .to(
            tileLabels,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.06,
              ease: 'power3.out',
            },
            0.34
          )
          .to(
            baseBar,
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'power3.out',
            },
            0.42
          );

        // Continuous scrubbed parallax/tracking motion across the wordmark as you scroll
        if (wordmarkText) {
          gsap.fromTo(
            wordmarkText,
            { letterSpacing: '0.03em' },
            {
              letterSpacing: '-0.015em',
              ease: 'none',
              scrollTrigger: {
                trigger: footerEl,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: 0.6,
              },
            }
          );
        }

        // Continuous scroll-linked rotation on the top-right YF hallmark emblem
        if (logoImg) {
          gsap.fromTo(
            logoImg,
            { rotate: -10 },
            {
              rotate: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: footerEl,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: 0.6,
              },
            }
          );
        }

        // Continuous scrubbed vertical parallax inside all 5 photo tiles
        tileImgs.forEach((img, idx) => {
          const offset = idx % 2 === 0 ? 7 : -7;
          gsap.fromTo(
            img,
            { yPercent: -offset, scale: 1.16 },
            {
              yPercent: offset,
              scale: 1.16,
              ease: 'none',
              scrollTrigger: {
                trigger: footerEl,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });

        // Subtle continuous breathing pulse on hallmark emblem when idle
        if (hallmark) {
          gsap.to(hallmark, {
            y: -6,
            duration: 2.6,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }
      }, footerEl);

      // Interactive letter hover wave (always active!)
      chars.forEach((charEl) => {
        const mask = charEl.parentElement;
        if (!mask) return;
        cleanupFns.push(
          on(mask, 'pointerenter', () => {
            gsap.to(charEl, {
              y: -14,
              color: '#e8a07a',
              duration: 0.28,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          })
        );
        cleanupFns.push(
          on(mask, 'pointerleave', () => {
            gsap.to(charEl, {
              y: 0,
              color: '#f7f3ee',
              duration: 0.45,
              ease: 'elastic.out(1, 0.5)',
              overwrite: 'auto',
            });
          })
        );
      });

      cleanupFns.push(initMagneticTargets(footerEl));
    },
    () => {
      // Reduced motion fallback: everything immediately visible
      footerEl.classList.add('is-reduced');
    }
  );
}

/**
 * Initializes the monumental shared site footer once per page lifecycle.
 */
export function initFooter() {
  if (initialized) return;

  ensureFooterFont();

  let footer = qs('[data-component="footer"]');
  if (!footer) {
    footer = createElement('footer', {
      'data-component': 'footer',
      role: 'contentinfo',
    });
    document.body.appendChild(footer);
  }

  footer.classList.add('yf-footer', 'yff-footer');
  footer.replaceChildren(
    createElement('div', { class: 'yff-footer__inner' }, [
      createWordmark(),
      createTileStrip(),
      createBottomBar(),
    ])
  );

  // Back to top button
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

  // Live Owerri (WAT) clock
  const clockEl = qs('[data-owerri-clock]', footer);
  if (clockEl) {
    clockInterval = window.setInterval(() => {
      clockEl.textContent = getOwerriTimeLabel();
    }, 1000);
  }

  initFooterAnimations(footer);
  initialized = true;
}

/**
 * Cleans up footer listeners, live clock, and GSAP context cleanly on page unload.
 */
export function destroyFooter() {
  if (clockInterval) {
    window.clearInterval(clockInterval);
    clockInterval = null;
  }
  cleanupFns.forEach((off) => off());
  cleanupFns = [];
  footerCtx?.revert();
  footerCtx = null;
  initialized = false;
}
