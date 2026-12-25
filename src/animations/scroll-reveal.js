/**
 * Yankee Furniture — The Measured Reveal (site-wide scroll choreography)
 *
 * One intentional reveal grammar for every page, drawn from the house's own
 * language of architectural sheets:
 *
 *   - Headings ......... words rise from behind a hard mask edge (expo.out)
 *   - Plates/photos .... uncovered by a bottom-up clip wipe, image settling
 *                        from a slight oversize (paintings: clip only, the
 *                        canvas itself is never scaled or cropped)
 *   - Rules/hairlines .. drawn in from the left, like a measure being ruled
 *   - Cards & rows ..... enter as one cascade — a slight hinge (rotationX)
 *                        from the baseline, staggered like works being hung
 *   - Body copy ........ a short rise with the blur clearing as it settles
 *
 * Everything is fail-open: content is visible in CSS by default and only
 * acquires a hidden start state once JavaScript + GSAP have safely created
 * its ScrollTrigger. Reduced motion returns immediately with a no-op.
 *
 * Page code may opt elements in explicitly with data-reveal="masked|clip|
 * rise|rule|ledger", and opt out with data-no-reveal. Elements already
 * choreographed by a page (hero scenes, scrubbed stages, pinned reels, or
 * gentleReveal targets marked data-yf-handled) are left strictly alone.
 * Dynamically rendered content (Salon filters, gallery walls) is picked up
 * by a MutationObserver and revealed in place.
 */

import { initGSAP, gsap, ScrollTrigger } from './gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { qsa } from '@utils/dom.js';

const GROUP_SELECTORS =
  '.wsl-wall__grid, .yw-commerce-grid, .yfg-wall__grid, [class*="__grid"], [class*="__wall"], [class*="__list"], [class*="__rows"], [class*="__cells"]';

const SKIP_SECTION =
  '.yfh-stage, .yfr-strip, .mansion-hero, .yf-hero, [data-scrub-section], [data-pin-section]';

const SKIP_RULES = '.yfa-makers__rule, .yfa-clause__rule-fill, .yf-ep__progress-fill';

const CARD_SCOPE = 'article, li, aside, .yw-card, .wsl-label, .yfh-edition, [data-yf-revealed="card"]';

/* ------------------------------------------------------------------ */
/* Word masking                                                        */
/* ------------------------------------------------------------------ */

function splitWords(el) {
  if (el.dataset.yfSplit || el.querySelector('.yf-hero-word-mask, .yfh-line-mask, .yf-rv-mask')) {
    return [];
  }
  const inners = [];

  const wrapText = (node) => {
    const parts = node.textContent.split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.appendChild(document.createTextNode(part));
        return;
      }
      const word = document.createElement('span');
      word.className = 'yf-rv-word';
      word.textContent = part;
      const mask = document.createElement('span');
      mask.className = 'yf-rv-mask';
      mask.appendChild(word);
      fragment.appendChild(mask);
      inners.push(word);
    });
    node.replaceWith(fragment);
  };

  const walk = (parent) => {
    Array.from(parent.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.textContent.trim()) wrapText(node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.tagName === 'BR' || node.hasAttribute('data-no-split')) return;
        walk(node);
      }
    });
  };

  walk(el);
  el.dataset.yfSplit = '1';
  const label = el.textContent.replace(/\s+/g, ' ').trim();
  if (label) el.setAttribute('aria-label', label);
  inners.forEach((span) => span.setAttribute('aria-hidden', 'true'));
  return inners;
}

/* ------------------------------------------------------------------ */
/* Main entry                                                          */
/* ------------------------------------------------------------------ */

/**
 * @param {HTMLElement} scope - the page <main> (Barba container)
 * @returns {() => void} cleanup
 */
export function initScrollReveals(scope) {
  if (!scope || prefersReducedMotion()) return () => {};
  initGSAP();

  const tweens = [];
  const claimed = new WeakSet();
  let observer = null;
  let scanTimer = 0;
  let dead = false;

  const firstSection = scope.querySelector(':scope > section') || scope.querySelector('section');

  const track = (tween) => {
    tweens.push(tween);
    return tween;
  };

  const isExplicit = (el) => el.hasAttribute && el.hasAttribute('data-reveal');

  function skipAuto(el) {
    if (!el || claimed.has(el)) return true;
    if (el.dataset && el.dataset.yfRevealed) return true;
    if (el.closest('[data-no-reveal]')) return true;
    if (el.closest('form')) return true;
    if (el.closest('dialog, .yw-qv')) return true;
    const section = el.closest('section');
    if (section && section.matches(SKIP_SECTION)) return true;
    if (section && section === firstSection) return true;
    if (section && /hero/i.test(section.className || '')) return true;
    return false;
  }

  function skipForCardChild(el) {
    return Boolean(el.closest(CARD_SCOPE));
  }

  const mark = (el, kind) => {
    claimed.add(el);
    el.dataset.yfRevealed = kind;
  };

  /* ---------------- treatments ---------------- */

  function treatMasked(el) {
    const inners = splitWords(el);
    if (!inners.length) return;
    mark(el, 'masked');
    gsap.set(inners, { yPercent: 118 });
    track(
      gsap.to(inners, {
        yPercent: 0,
        duration: 1.15,
        ease: 'expo.out',
        stagger: 0.045,
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      })
    );
  }

  function treatClip(el) {
    mark(el, 'clip');
    const img = el.querySelector('img:not(.salon-frame__img)');
    const isPainting = Boolean(el.querySelector('.salon-frame')) || el.classList.contains('salon-frame');
    gsap.set(el, { clipPath: 'inset(0% 0% 100% 0%)', overflow: 'hidden' });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
    tl.to(el, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.25,
      ease: 'expo.out',
      onComplete: () => gsap.set(el, { clearProps: 'clipPath,overflow' }),
    });
    if (img && !isPainting && !el.classList.contains('salon-frame')) {
      gsap.set(img, { scale: 1.12 });
      tl.to(
        img,
        {
          scale: 1,
          duration: 1.25,
          ease: 'expo.out',
          onComplete: () => gsap.set(img, { clearProps: 'transform' }),
        },
        0
      );
    }
    track(tl);
  }

  function treatRise(el, { y = 24, start = 'top 90%', blur = true } = {}) {
    mark(el, 'rise');
    const from = { y, autoAlpha: 0 };
    if (blur) from.filter = 'blur(6px)';
    track(
      gsap.fromTo(el, from, {
        y: 0,
        autoAlpha: 1,
        filter: 'blur(0px)',
        duration: 1.05,
        ease: 'power3.out',
        clearProps: 'transform,filter',
        scrollTrigger: { trigger: el, start, once: true },
      })
    );
  }

  function treatRule(el) {
    mark(el, 'rule');
    gsap.set(el, { scaleX: 0, transformOrigin: 'left center' });
    track(
      gsap.to(el, {
        scaleX: 1,
        duration: 1.1,
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    );
  }

  function treatGroup(container) {
    const items = Array.from(container.children).filter(
      (child) =>
        child instanceof HTMLElement &&
        !claimed.has(child) &&
        !child.dataset.yfRevealed &&
        !child.dataset.yfHandled &&
        child.offsetParent !== null || child.tagName === 'LI'
    ).filter((child) => !skipAuto(child) || isExplicit(child));

    // Keep only meaningful items; a layout shell with 1-2 children is not a cascade.
    const real = items.filter((c) => ['ARTICLE', 'LI', 'FIGURE', 'ASIDE'].includes(c.tagName) || c.children.length > 0);
    if (real.length < 2) return;
    real.forEach((item) => mark(item, 'card'));

    if (real.length > 8) {
      gsap.set(container, { perspective: 1200 });
      gsap.set(real, { y: 36, autoAlpha: 0, rotationX: 6, transformOrigin: '50% 100%' });
      const st = ScrollTrigger.batch(real, {
        start: 'top 94%',
        once: true,
        onEnter: (batch) =>
          track(
            gsap.to(batch, {
              y: 0,
              autoAlpha: 1,
              rotationX: 0,
              duration: 1,
              ease: 'power3.out',
              stagger: 0.07,
              clearProps: 'transform',
              overwrite: true,
            })
          ),
      });
      tweens.push({ scrollTrigger: st }); // batch returns triggers; killed via st below too
      real._yfBatch = st;
      return;
    }

    gsap.set(container, { perspective: 1200 });
    track(
      gsap.fromTo(
        real,
        { y: 34, autoAlpha: 0, rotationX: 7, transformOrigin: '50% 100%' },
        {
          y: 0,
          autoAlpha: 1,
          rotationX: 0,
          duration: 1.05,
          ease: 'power3.out',
          stagger: 0.085,
          clearProps: 'transform',
          scrollTrigger: { trigger: container, start: 'top 88%', once: true },
        }
      )
    );
  }

  /* ---------------- discovery ---------------- */

  function scan(root) {
    if (dead || !root || !root.querySelectorAll) return;
    const within = (sel) => {
      const out = [];
      if (root.matches && root.matches(sel)) out.push(root);
      out.push(...qsa(sel, root));
      return out;
    };

    // 1 · Explicit opt-ins (also honoured inside the hero / first section)
    within('[data-reveal]').forEach((el) => {
      if (claimed.has(el) || el.dataset.yfRevealed) return;
      if (el.closest('[data-no-reveal]')) return;
      const kind = el.getAttribute('data-reveal') || 'rise';
      if (kind === 'masked') treatMasked(el);
      else if (kind === 'clip' || kind === 'media') treatClip(el);
      else if (kind === 'rule') treatRule(el);
      else if (kind === 'ledger') treatRise(el, { y: 18, start: 'top 92%', blur: false });
      else treatRise(el, {});
    });

    // 2 · Card cascades (groups first, so card children are claimed before auto rules)
    const containers = new Set(within(GROUP_SELECTORS));
    // A dynamically replaced child (Salon filter) belongs to its group container.
    if (root.parentElement) {
      let node = root;
      while (node && node !== scope) {
        if (node.matches && node.matches(GROUP_SELECTORS)) containers.add(node);
        node = node.parentElement;
      }
    }
    containers.forEach((container) => {
      if (skipAuto(container) && !isExplicit(container)) {
        // Still cascade an explicitly revealed group, but never a hero/skipped section.
        const section = container.closest('section');
        if (section && (section.matches(SKIP_SECTION) || section === firstSection || /hero/i.test(section.className || ''))) return;
        if (!isExplicit(container)) return;
      }
      treatGroup(container);
    });

    // 3 · Section headings — masked words
    within('h1, h2').forEach((el) => {
      if (skipAuto(el) || skipForCardChild(el)) return;
      treatMasked(el);
    });

    // 4 · Rules / hairlines — drawn measures
    within('hr, [class*="__rule"], [class*="hairline"]').forEach((el) => {
      if (skipAuto(el) || el.matches(SKIP_RULES)) return;
      if (el.closest('article, li')) return;
      treatRule(el);
    });

    // 5 · Eyebrows + section body copy — short settle
    within('.yw-eyebrow, .yf-eyebrow, [class*="eyebrow"]').forEach((el) => {
      if (skipAuto(el) || skipForCardChild(el)) return;
      treatRise(el, { y: 14, start: 'top 94%', blur: false });
    });
    within('p').forEach((el) => {
      if (skipAuto(el) || skipForCardChild(el)) return;
      if (el.closest('figure, figcaption')) return;
      if ((el.textContent || '').trim().length < 24) return;
      treatRise(el, { y: 22, start: 'top 92%' });
    });

    // 6 · Plates & paintings — clip uncover
    within('figure').forEach((el) => {
      if (skipAuto(el) || skipForCardChild(el)) return;
      if (!el.querySelector('img')) return;
      treatClip(el);
    });
    within('.salon-frame').forEach((el) => {
      if (claimed.has(el) || el.dataset.yfRevealed) return;
      if (el.closest('[data-yf-revealed="card"], article, li, dialog, .yw-qv, .wcb-preview')) return;
      if (skipAuto(el)) return;
      treatClip(el);
    });
  }

  scan(scope);

  /* Dynamic content — filtered walls, injected plates */
  if (typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver((mutations) => {
      let dirty = false;
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE && scope.contains(node)) dirty = true;
        });
      });
      if (!dirty || dead) return;
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(() => {
        if (dead) return;
        scan(scope);
        ScrollTrigger.refresh();
      }, 140);
    });
    observer.observe(scope, { childList: true, subtree: true });
  }

  return () => {
    dead = true;
    window.clearTimeout(scanTimer);
    if (observer) observer.disconnect();
    tweens.forEach((tween) => {
      try {
        if (tween.scrollTrigger && typeof tween.scrollTrigger.kill === 'function' && tween.kill === undefined) {
          tween.scrollTrigger.kill();
        }
        if (typeof tween.kill === 'function') tween.kill();
      } catch {
        /* already reverted */
      }
    });
    // Batch trigger arrays stored on elements
    qsa('[data-yf-revealed]', scope).forEach((el) => {
      try {
        if (el._yfBatch) {
          (Array.isArray(el._yfBatch) ? el._yfBatch : [el._yfBatch]).forEach((st) => st && st.kill && st.kill());
        }
        gsap.set(el, { clearProps: 'all' });
      } catch {
        /* noop */
      }
      delete el.dataset.yfRevealed;
    });
  };
}
