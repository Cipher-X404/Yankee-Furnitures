/**
 * Yankee Furniture — The Measured Reveal (site-wide scroll choreography)
 *
 * One intentional reveal grammar for every page, drawn from the house's own
 * language of architectural sheets:
 *
 *   - Sections ........ every section on every page arrives as one composed
 *                        sheet: its plates lift and settle together, so a
 *                        section reads as a single gesture instead of a pile
 *                        of unrelated pieces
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

/**
 * Leaf-level reveal targets — the elements that carry their own treatment
 * (masked heading, clipped plate, ruled hairline, rising copy). A section
 * "plate" is never one of these, so no element is ever animated twice.
 */
const LEAF_TARGETS =
  'h1, h2, h3, p, figure, hr, .salon-frame, .yw-eyebrow, .yf-eyebrow, [class*="eyebrow"], [class*="__rule"], [class*="hairline"]';

/**
 * A plate holding any of these is never hidden: an invisible control is
 * skipped by the tab order, so a visitor could never reach the house book
 * form, a media player, or an embedded frame.
 */
const PLATE_BLOCKERS =
  'form, input, textarea, select, option, [contenteditable=""], [contenteditable="true"], iframe, canvas, video, audio';

/**
 * Screen-reader-only and decorative furniture. These are never treated:
 * hiding them would drop real copy from the accessibility tree, and they are
 * not part of the page's visual composition.
 */
const NON_VISUAL = '.visually-hidden, .sr-only, [hidden], [aria-hidden="true"]';

/**
 * The inline properties this module writes. Cleared verbatim on teardown —
 * `clearProps: "all"` would wipe unrelated inline styles the page owns.
 */
const REVEAL_PROPS =
  'transform,scale,rotate,translate,perspective,opacity,visibility,filter,clipPath,transformOrigin';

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
/* Layout safety                                                       */
/* ------------------------------------------------------------------ */

/**
 * Collects every element the page's own animation code is already moving.
 * The reveal never touches those: a second animation on the same element
 * would fight the first one, and clearing the reveal's properties would
 * wipe the page's motion away.
 *
 * @returns {Set<Element>}
 */
function collectAnimatedTargets() {
  const animated = new Set();
  try {
    const children = gsap.globalTimeline.getChildren(true, true, true);
    children.forEach((child) => {
      if (!child || typeof child.targets !== 'function') return;
      let list = [];
      try {
        list = child.targets() || [];
      } catch {
        list = [];
      }
      list.forEach((el) => {
        if (el && el.nodeType === 1) animated.add(el);
      });
    });
  } catch {
    /* the global timeline is not introspectable — fall back to inline styles */
  }
  return animated;
}

/**
 * Finds the elements inside `root` whose positioning a transform would
 * break. A transform (or perspective, filter, will-change) turns an element
 * into the containing block for any `position: fixed` descendant, and
 * changes the box a `position: sticky` descendant measures itself against.
 * GSAP pins with `position: fixed` too, so pinned subtrees count as well.
 *
 * @param {Element} root
 * @returns {Element[]}
 */
function findLayoutSensitive(root) {
  const sensitive = [];
  if (!root || !root.querySelectorAll) return sensitive;

  let nodes = [];
  try {
    nodes = root.querySelectorAll('*');
  } catch {
    return sensitive;
  }

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (node.classList && node.classList.contains('pin-spacer')) {
      sensitive.push(node);
      continue;
    }
    let position = '';
    try {
      position = window.getComputedStyle(node).position;
    } catch {
      position = '';
    }
    if (position === 'fixed' || position === 'sticky') sensitive.push(node);
  }

  return sensitive;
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
  let sensitive = [];
  let animated = new Set();
  /**
   * Elements the page's own animation code owns. Once the reveal has seen
   * that the page is moving an element, it never touches it again — a later
   * rescan must not pick up an animation the page has already finished and
   * reset it to the hidden start state.
   */
  const pageOwned = new WeakSet();

  const firstSection = scope.querySelector(':scope > section') || scope.querySelector('section');

  const track = (tween) => {
    tweens.push(tween);
    // Remember the trigger on the element it animates, so the safety net
    // can cancel a reveal that can never fire.
    const trigger = tween && tween.scrollTrigger;
    if (trigger) {
      let list = [];
      try {
        list = tween.targets ? tween.targets() : [];
      } catch {
        list = [];
      }
      list.forEach((el) => {
        if (el && el.nodeType === 1) el._yfTrigger = trigger;
      });
    }
    return tween;
  };

  const isExplicit = (el) => el.hasAttribute && el.hasAttribute('data-reveal');

  /**
   * True when `el` holds content that a transform would detach from the
   * viewport (fixed / sticky / GSAP-pinned descendants).
   */
  const isLayoutSensitive = (el) => {
    if (!el) return false;
    for (let i = 0; i < sensitive.length; i += 1) {
      const node = sensitive[i];
      if (node === el || el.contains(node)) return true;
    }
    return false;
  };

  /** True when the element is already within the opening viewport. */
  const isOnScreen = (el) => {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false;
    const rect = el.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) return false;
    return rect.top < (window.innerHeight || 0) && rect.bottom > 0;
  };

  const mark = (el, kind) => {
    claimed.add(el);
    el.dataset.yfRevealed = kind;
  };

  /**
   * True when the element is already being moved by the page's own code —
   * an inline style GSAP wrote, or a live tween. The reveal leaves those
   * strictly alone so two animations never fight over one element.
   */
  const isAlreadyAnimated = (el) => {
    if (!el) return false;
    if (pageOwned.has(el)) return true;
    const style = el.style;
    if (style) {
      if (style.transform || style.clipPath || style.filter) return true;
      if (style.opacity && parseFloat(style.opacity) < 1) return true;
      if (style.visibility && style.visibility !== 'visible') return true;
    }
    return animated.has(el);
  };

  /**
   * True when the element carries a transform of its own (from CSS or from
   * the page's code). Adding a second transform would replace it.
   */
  const hasOwnTransform = (el) => {
    try {
      return window.getComputedStyle(el).transform !== 'none';
    } catch {
      return true;
    }
  };

  function skipAuto(el) {
    if (!el || claimed.has(el)) return true;
    if (el.dataset && el.dataset.yfRevealed) return true;
    if (el.closest('[data-no-reveal]')) return true;
    if (el.closest('form')) return true;
    if (el.closest('dialog, .yw-qv')) return true;
    if (el.closest(NON_VISUAL)) return true;
    const section = el.closest('section');
    if (section && section.matches(SKIP_SECTION)) return true;
    if (section && /hero/i.test(section.className || '')) return true;
    // The opening viewport is left exactly as it was authored; only what
    // sits below the fold in the first section waits for the visitor.
    if (section && section === firstSection && isOnScreen(el)) return true;
    // The page already animates this one — remember it, so a later rescan
    // never resets an animation the page has already run.
    if (isAlreadyAnimated(el)) {
      pageOwned.add(el);
      return true;
    }
    return false;
  }

  function skipForCardChild(el) {
    return Boolean(el.closest(CARD_SCOPE));
  }

  /* ---------------- treatments ---------------- */

  /**
   * The section treatment — every section arrives as one sheet.
   *
   * A section's "plates" are its direct element children: the blocks that
   * make up the section. They lift and settle together so the section reads
   * as a single composed gesture. Plates are deliberately disjoint from the
   * leaf treatments below, so no element is ever animated twice.
   */
  function collectSectionPlates(section) {
    const plates = [];

    Array.from(section.children).forEach((child) => {
      if (!(child instanceof HTMLElement)) return;
      if (child.hasAttribute('data-no-reveal')) return;
      if (claimed.has(child)) return;
      if (child.dataset.yfRevealed || child.dataset.yfHandled) return;
      // Leaf targets carry their own treatment.
      if (child.matches(LEAF_TARGETS)) return;
      // Card cascades own their container.
      if (child.matches(GROUP_SELECTORS)) return;
      // Explicit opt-ins own themselves.
      if (child.hasAttribute('data-reveal')) return;
      // Screen-reader-only and decorative furniture.
      if (child.matches(NON_VISUAL)) return;
      // Never hide a plate that holds a control the visitor must reach.
      if (child.querySelector(PLATE_BLOCKERS)) return;
      // A transform here would detach fixed / sticky / pinned content.
      if (isLayoutSensitive(child)) return;
      // The page already moves this one.
      if (isAlreadyAnimated(child)) {
        pageOwned.add(child);
        return;
      }
      // An element with a transform of its own keeps it — a second transform
      // would replace it, and an absolutely placed layer is decoration
      // rather than a plate of content.
      if (hasOwnTransform(child)) return;
      let position = '';
      try {
        position = window.getComputedStyle(child).position;
      } catch {
        position = '';
      }
      if (position === 'absolute' || position === 'fixed') return;
      // Not rendered — nothing to reveal.
      if (!child.getClientRects().length) return;
      plates.push(child);
    });

    return plates;
  }

  function treatSection(section) {
    const plates = collectSectionPlates(section);
    mark(section, 'section');
    if (!plates.length) return;

    plates.forEach((plate) => mark(plate, 'plate'));

    gsap.set(plates, { y: 26, autoAlpha: 0 });
    track(
      gsap.to(plates, {
        y: 0,
        autoAlpha: 1,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.07,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: section, start: 'top 92%', once: true },
      })
    );
  }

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
    // A rise replaces the element's own transform — never take one away.
    if (hasOwnTransform(el)) return;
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
    if (hasOwnTransform(el)) return;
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
    // A perspective/transform on the container would detach any fixed or
    // sticky descendant — leave those layouts entirely alone.
    if (isLayoutSensitive(container)) return;
    // A container that already carries a transform of its own keeps it.
    if (hasOwnTransform(container)) return;

    const items = Array.from(container.children).filter((child) => {
      if (!(child instanceof HTMLElement)) return false;
      if (claimed.has(child)) return false;
      if (child.dataset.yfRevealed) return false;
      if (child.dataset.yfHandled) return false;
      if (!child.getClientRects().length && child.tagName !== 'LI') return false;
      return true;
    }).filter((child) => !skipAuto(child) || isExplicit(child));

    // Keep only meaningful items; a layout shell with 1-2 children is not a cascade.
    const real = items.filter(
      (c) => ['ARTICLE', 'LI', 'FIGURE', 'ASIDE'].includes(c.tagName) || c.children.length > 0
    );
    if (real.length < 2) return;

    // A card that carries fixed/sticky content, or a transform of its own,
    // must not be transformed.
    const cascade = real.filter(
      (item) => !isLayoutSensitive(item) && !hasOwnTransform(item) && !isAlreadyAnimated(item)
    );
    if (cascade.length < 2) return;

    cascade.forEach((item) => mark(item, 'card'));

    gsap.set(container, { perspective: 1200 });
    const releasePerspective = () => gsap.set(container, { clearProps: 'perspective' });

    if (cascade.length > 8) {
      gsap.set(cascade, { y: 36, autoAlpha: 0, rotationX: 6, transformOrigin: '50% 100%' });
      const st = ScrollTrigger.batch(cascade, {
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
              clearProps: 'transform,opacity,visibility',
              overwrite: true,
              onComplete: releasePerspective,
            })
          ),
      });
      cascade.forEach((item) => {
        item._yfBatch = st;
      });
      return;
    }

    track(
      gsap.fromTo(
        cascade,
        { y: 34, autoAlpha: 0, rotationX: 7, transformOrigin: '50% 100%' },
        {
          y: 0,
          autoAlpha: 1,
          rotationX: 0,
          duration: 1.05,
          ease: 'power3.out',
          stagger: 0.085,
          clearProps: 'transform,opacity,visibility',
          onComplete: releasePerspective,
          scrollTrigger: { trigger: container, start: 'top 88%', once: true },
        }
      )
    );
  }

  /* ---------------- discovery ---------------- */

  function scan(root) {
    if (dead || !root || !root.querySelectorAll) return;
    animated = collectAnimatedTargets();
    const within = (sel) => {
      const out = [];
      if (root.matches && root.matches(sel)) out.push(root);
      out.push(...qsa(sel, root));
      return out;
    };

    // 0 · Section plates — every section arrives as one composed sheet.
    within('section').forEach((section) => {
      if (claimed.has(section) || section.dataset.yfRevealed) return;
      if (section.closest('[data-no-reveal]')) {
        section.dataset.yfRevealSkip = 'opted-out';
        return;
      }
      // Heroes and pinned/scrubbed stages keep their own choreography.
      if (section.matches(SKIP_SECTION) || /hero/i.test(section.className || '')) {
        section.dataset.yfRevealSkip = 'choreographed';
        return;
      }
      treatSection(section);
    });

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
        if (section && (section.matches(SKIP_SECTION) || /hero/i.test(section.className || ''))) return;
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

  /**
   * Safety net — a reveal whose trigger can never fire (a section shorter
   * than the scroll range that ends above it) must not strand its content
   * in the hidden start state. Anything already inside the viewport is
   * released immediately.
   */
  function releaseStuckReveals() {
    qsa('[data-yf-revealed]', scope).forEach((el) => {
      const style = el.style;
      const hidden = style.opacity === '0' || style.visibility === 'hidden';
      if (!hidden) return;
      if (!isOnScreen(el)) return;
      gsap.set(el, { clearProps: REVEAL_PROPS });
      const trigger = el._yfTrigger;
      if (trigger && typeof trigger.kill === 'function') trigger.kill();
      const batch = el._yfBatch;
      if (batch) {
        (Array.isArray(batch) ? batch : [batch]).forEach((st) => st && st.kill && st.kill());
      }
      // A cascade that never ran would leave its container's perspective
      // behind, which changes how the card's own children are laid out.
      const parent = el.parentElement;
      if (parent && parent.style && parent.style.perspective) {
        gsap.set(parent, { clearProps: 'perspective' });
      }
    });
  }

  sensitive = findLayoutSensitive(scope);
  scan(scope);

  // Give the browser one frame to settle, then release anything the
  // observer cannot reach.
  window.requestAnimationFrame(() => {
    if (dead) return;
    releaseStuckReveals();
  });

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
        sensitive = findLayoutSensitive(scope);
        scan(scope);
        releaseStuckReveals();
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
        gsap.set(el, { clearProps: REVEAL_PROPS });
      } catch {
        /* noop */
      }
      delete el.dataset.yfRevealed;
    });
    qsa('[data-yf-reveal-skip]', scope).forEach((el) => {
      delete el.dataset.yfRevealSkip;
    });
  };
}
