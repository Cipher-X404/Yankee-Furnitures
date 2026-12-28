/**
 * Yankee Furniture — Shared Collection Worlds Utilities & Quick View Dialog
 * Used by all seven collection worlds, The Salon, the Collections hub and the
 * homepage Salon feature. All media is local WebP under /public/images with
 * intrinsic width/height attributes; paintings are never cropped or stretched.
 */

import { createElement, on, lockScroll, unlockScroll } from '@utils/dom.js';
import { resolvePublicAsset, resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { formatNaira } from '@utils/format.js';
import { prefersReducedMotion } from '@utils/device.js';
import { mediaSize } from '@data/media-dims.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { gsap } from '@animations/gsap-config.js';
import { getLenis } from '@animations/scroll-animations.js';

/** Resolve a repo public path (`/images/...` or `images/...`) against BASE_URL. */
export function asset(src = '') {
  return resolvePublicAsset(String(src || '').replace(/^\/+/, ''));
}

/** Build an <img> with intrinsic width/height and safe defaults. */
export function localImg(src, alt = '', className = '', options = {}) {
  const dims = mediaSize(src) || { width: 1200, height: 900 };
  return createElement('img', {
    src: asset(src),
    width: dims.width,
    height: dims.height,
    alt,
    class: className || undefined,
    loading: options.loading || 'lazy',
    decoding: 'async',
    ...(options.srcset ? { srcset: options.srcset } : {}),
    ...(options.sizes && options.srcset ? { sizes: options.sizes } : {}),
    ...(options.style ? { style: options.style } : {}),
  });
}

/**
 * Renders an artwork in a CSS moulding frame (gold / walnut / black / oak),
 * with an optional linen mat. The canvas image always keeps height:auto.
 */
export function framedArt(art, options = {}) {
  const fullDims = mediaSize(art.image);
  const fullW = fullDims ? fullDims.width : 1050;
  const isLocalArt = typeof art.image === 'string' && art.image.startsWith('/images/art/');
  const thumbPath = isLocalArt ? `/images/art/thumbs/${art.image.split('/').pop()}` : '';
  const defaultSrcset =
    isLocalArt && options.srcset !== null
      ? `${asset(thumbPath)} 640w, ${asset(art.image)} ${fullW}w`
      : undefined;
  const srcset = options.srcset !== undefined ? options.srcset : defaultSrcset;
  const sizes =
    options.sizes ||
    (srcset ? '(max-width: 640px) 82vw, (max-width: 1024px) 44vw, 30vw' : undefined);

  const img = localImg(
    art.image,
    art.imageAlt || art.title,
    'salon-frame__img',
    {
      loading: options.loading || 'lazy',
      srcset,
      sizes,
      style: 'width:100%;height:auto;display:block;max-width:100%;',
    }
  );

  const inner = art.hasMat
    ? createElement('div', { class: 'salon-frame__mat' }, [img])
    : img;

  return createElement(
    'div',
    {
      class: `salon-frame salon-frame--${art.frame || 'walnut'}${art.hasMat ? ' salon-frame--matted' : ''}${options.className ? ` ${options.className}` : ''}`,
    },
    [inner]
  );
}

/** Resolved /contact/ URL for an enquiry context. */
export function enquiryHref(context) {
  return resolveRoute(buildEnquiryHref(context));
}

/** Enquiry anchor with prefill context (passes through resolveRoute). */
export function enquiryLink(context, label, className = 'yw-btn yw-btn--solid', extraAttrs = {}) {
  return createElement(
    'a',
    {
      href: resolveRoute(buildEnquiryHref(context)),
      class: className,
      ...extraAttrs,
    },
    [label]
  );
}

/** Internal route anchor (passes through resolveRoute, keeps trailing slash + hash). */
export function routeLink(path, label, className = 'yw-btn yw-btn--outline', extraAttrs = {}) {
  return createElement('a', { href: resolveRoute(path), class: className, ...extraAttrs }, [label]);
}

/* ======================================================================
   QUICK VIEW <dialog> (singleton, shared across rebuilt commerce surfaces)
   ====================================================================== */

let qvInstance = null;

function createQuickView() {
  const closeBtn = createElement(
    'button',
    { type: 'button', class: 'yw-qv__close', 'aria-label': 'Close quick view' },
    [createElement('i', { class: 'ri-close-line', 'aria-hidden': 'true' })]
  );
  const eyebrowEl = createElement('p', { class: 'yw-qv__eyebrow' });
  const titleEl = createElement('h2', { class: 'yw-qv__title', id: 'yw-qv-title' });
  const metaEl = createElement('p', { class: 'yw-qv__meta' });
  const priceNoteEl = createElement('span', { class: 'yw-qv__price-note' });
  const priceValEl = createElement('span', { class: 'yw-qv__price-val' });
  const priceWrap = createElement('div', { class: 'yw-qv__price' }, [priceNoteEl, priceValEl]);
  const factsEl = createElement('dl', { class: 'yw-qv__facts' });
  const storyEl = createElement('p', { class: 'yw-qv__story' });
  const noteEl = createElement('p', { class: 'yw-qv__note' });
  const enquireBtn = createElement('a', { class: 'yw-btn yw-qv__enquire', href: resolveRoute('/contact/') }, [
    'Enquire about this piece',
  ]);
  const roomBtn = createElement('a', { class: 'yw-btn yw-btn--outline', href: resolveRoute('/collections/') }, [
    'See the full room',
  ]);
  const actionsEl = createElement('div', { class: 'yw-qv__actions' }, [enquireBtn, roomBtn]);

  const mediaWrap = createElement('div', { class: 'yw-qv__media' });
  const bodyWrap = createElement('div', { class: 'yw-qv__body' }, [
    eyebrowEl,
    titleEl,
    metaEl,
    priceWrap,
    factsEl,
    storyEl,
    noteEl,
    actionsEl,
  ]);
  const card = createElement('div', { class: 'yw-qv__card' }, [mediaWrap, bodyWrap]);

  const dialog = createElement(
    'dialog',
    { class: 'yw-qv', 'aria-labelledby': 'yw-qv-title', closedby: 'any' },
    [
      createElement('div', { class: 'yw-qv__inner' }, [closeBtn, card]),
    ]
  );

  let lastTrigger = null;
  let restoreFocusOnClose = true;

  function afterClosed() {
    unlockScroll();
    try {
      getLenis()?.start();
    } catch {
      /* smooth scroll may be inactive */
    }
    if (restoreFocusOnClose && lastTrigger && document.contains(lastTrigger)) {
      try {
        lastTrigger.focus({ preventScroll: true });
      } catch {
        lastTrigger.focus();
      }
    }
    lastTrigger = null;
  }

  function close(opts = {}) {
    restoreFocusOnClose = opts.restoreFocus !== false;
    if (dialog.open) dialog.close();
  }

  closeBtn.addEventListener('click', () => close());
  // Light dismiss is declarative where the browser supports `closedby`
  // (Chrome 134, Edge 134, Firefox 141). Safari does not, so keep a fallback
  // there — and test the pointer *position* rather than event.target, because
  // the <dialog> is also the target for its own padding and the gaps between
  // its children, so a target check would close on those clicks.
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const outside = (event) => {
      const r = dialog.getBoundingClientRect();
      return (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      );
    };
    dialog.addEventListener('pointerdown', (event) => {
      pressedOutside = outside(event);
    });
    dialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && outside(event)) close();
    });
  }
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('close', afterClosed);

  // Closing when the visitor follows an enquiry link (no focus jump, scroll unlocks immediately)
  enquireBtn.addEventListener('click', () => close({ restoreFocus: false }));
  roomBtn.addEventListener('click', () => close({ restoreFocus: false }));

  function open(item, trigger) {
    lastTrigger = trigger || document.activeElement;
    restoreFocusOnClose = true;

    eyebrowEl.textContent = item.eyebrow || 'YANKEE FURNITURES · COLLECTIONS';
    titleEl.textContent = item.title || '';

    const metaParts = [item.medium || item.material, item.dimensions].filter(Boolean);
    metaEl.textContent = metaParts.join(' · ');
    metaEl.hidden = metaParts.length === 0;

    if (typeof item.price === 'number') {
      priceNoteEl.textContent = item.priceNote || 'Indicative price';
      priceValEl.textContent = formatNaira(item.price);
      priceWrap.hidden = false;
    } else {
      priceWrap.hidden = true;
    }

    const facts = [
      ['Material', item.material],
      ['Dimensions', item.dimensions],
      ['Lead time', item.leadTime],
      ['Availability', item.availability],
    ].filter(([, val]) => Boolean(val));

    factsEl.replaceChildren(
      ...facts.flatMap(([k, v]) => [
        createElement('dt', {}, [k]),
        createElement('dd', {}, [v]),
      ])
    );
    factsEl.hidden = facts.length === 0;

    storyEl.textContent = item.story || '';
    storyEl.hidden = !item.story;

    noteEl.textContent = item.note || '';
    noteEl.hidden = !item.note;

    // Media — paintings keep full uncropped aspect inside CSS frames
    mediaWrap.className = `yw-qv__media${item.isArt ? ' yw-qv__media--art' : ''}`;
    if (item.isArt && item.artwork) {
      mediaWrap.replaceChildren(framedArt(item.artwork, { loading: 'eager', srcset: null }));
    } else {
      mediaWrap.replaceChildren(
        localImg(item.image, item.imageAlt || item.title, 'yw-qv__photo', {
          loading: 'eager',
        })
      );
    }

    const about =
      item.enquireAbout || (item.isArt ? `${item.title} (${item.dimensions || 'original'})` : item.title);
    enquireBtn.textContent = item.enquireLabel || 'Enquire about this piece';
    enquireBtn.setAttribute(
      'href',
      resolveRoute(
        buildEnquiryHref({
          intent: 'piece',
          about,
          from: item.fromSlug || 'collections',
        })
      )
    );

    if (item.roomUrl === null || item.roomUrl === false) {
      roomBtn.hidden = true;
    } else {
      const rawRoom = item.roomUrl || resolveRoute('/gallery/showroom/');
      roomBtn.hidden = false;
      roomBtn.setAttribute(
        'href',
        rawRoom.startsWith('http') ? rawRoom : resolveRoute(rawRoom)
      );
      roomBtn.textContent = item.roomLabel || 'Plan a showroom visit';
    }

    if (!dialog.open) {
      document.body.appendChild(dialog);
      dialog.showModal();
      lockScroll();
      try {
        getLenis()?.stop();
      } catch {
        /* optional */
      }
    }
    // Scroll content back to top for new item
    dialog.querySelector('.yw-qv__inner')?.scrollTo?.(0, 0);
    mediaWrap.closest('.yw-qv__inner')?.scrollTo?.(0, 0);
    closeBtn.focus({ preventScroll: true });
  }

  return { dialog, open, close };
}

/** Returns singleton Quick View controller and registers its cleanup on unload. */
export function getQuickView() {
  if (!qvInstance || !document.body.contains(qvInstance.dialog)) {
    const instance = createQuickView();
    qvInstance = instance;
  }
  return qvInstance;
}

/**
 * Generic commerce card used by worlds (rooms, objects, lighting, etc).
 */
export function pieceCard(item, options = {}) {
  const {
    className = '',
    indexLabel = '',
    badge = '',
    metaLine = item.material || '',
    dimsLine = item.dimensions || '',
    showStory = false,
    contain = false,
    naturalMedia = false,
    nameTag = 'h3',
    buttonWrapClass = '',
  } = options;

  const naturalStyle =
    contain || naturalMedia
      ? 'width:100%;height:auto;display:block;'
      : undefined;

  const mediaBtn = createElement(
    'button',
    {
      type: 'button',
      class: `yw-card__media-btn${contain ? ' yw-card__media-btn--contain' : ''}${naturalMedia ? ' yw-card__media-btn--natural' : ''}`,
      'aria-label': `Quick view ${item.name}`,
    },
    [
      localImg(item.image, item.imageAlt || item.alt || item.name, 'yw-card__img', {
        style: naturalStyle,
      }),
      createElement('span', { class: 'yw-card__quick-hint', 'aria-hidden': 'true' }, ['Quick view']),
    ]
  );
  on(mediaBtn, 'click', () =>
    getQuickView().open(
      {
        title: item.name,
        eyebrow: item.eyebrow || indexLabel || 'YANKEE WORKSHOP · OWERRI',
        image: item.image,
        imageAlt: item.imageAlt || item.alt,
        material: item.material || item.provenance?.material || metaLine,
        dimensions: item.dimensions || dimsLine,
        price: item.price,
        priceNote: item.priceNote || 'Indicative',
        availability: item.availability,
        leadTime: item.leadTime,
        story: item.story,
        note: item.note || options.note || 'Made in our Owerri workshop circle. Indicative pricing shown; confirm finish and delivery quote before ordering.',
        roomUrl:
          options.roomUrl !== undefined
            ? options.roomUrl
            : COLLECTION_ROOMS.find((r) => r.slug === (options.fromSlug || item.room))?.url || '/collections/',
        roomLabel:
          options.roomLabel !== undefined ? options.roomLabel : 'See the full room',
        fromSlug: options.fromSlug || item.room || 'collections',
      },
      mediaBtn
    )
  );

  const qvBtn = createElement('button', { type: 'button', class: 'yw-card__qv' }, ['Quick View']);
  on(qvBtn, 'click', () => mediaBtn.click());

  const priceLine =
    typeof item.price === 'number'
      ? createElement('div', { class: 'yw-card__price-row' }, [
          createElement('span', { class: 'yw-card__price-note' }, [item.priceNote || 'From']),
          createElement('span', { class: 'yw-card__price' }, [formatNaira(item.price)]),
        ])
      : null;

  return createElement('article', { class: `yw-card ${className}`.trim() }, [
    createElement('div', { class: `yw-card__media${contain ? ' yw-card__media--contain' : ''}${naturalMedia ? ' yw-card__media--natural' : ''}` }, [
      mediaBtn,
      badge
        ? createElement('span', { class: 'yw-card__badge' }, [badge])
        : null,
      indexLabel
        ? createElement('span', { class: 'yw-card__index', 'aria-hidden': 'true' }, [indexLabel])
        : null,
    ]),
    createElement('div', { class: 'yw-card__body' }, [
      createElement('p', { class: 'yw-card__meta' }, [metaLine]),
      createElement(nameTag, { class: 'yw-card__name' }, [item.name]),
      dimsLine ? createElement('p', { class: 'yw-card__dims' }, [dimsLine]) : null,
      item.leadTime ? createElement('p', { class: 'yw-card__lead' }, [item.leadTime]) : null,
      showStory && item.story ? createElement('p', { class: 'yw-card__story' }, [item.story]) : null,
      priceLine,
      createElement('div', { class: `yw-card__actions ${buttonWrapClass}`.trim() }, [
        qvBtn,
        enquiryLink(
          { intent: 'piece', about: item.name, from: options.fromSlug || item.room || 'collections' },
          'Enquire',
          'yw-card__enquire'
        ),
      ]),
    ]),
  ]);
}

/** Adapt a PIECES record into Quick View fields cleanly. */
export function pieceToQv(piece, extra = {}) {
  return {
    title: piece.name,
    eyebrow: `${(piece.room || '').replace(/-/g, ' ').toUpperCase()} · YANKEE WORKSHOP`,
    image: piece.image,
    imageAlt: piece.imageAlt,
    material: piece.material || piece.provenance?.material || '',
    dimensions: piece.dimensions,
    price: piece.price,
    priceNote: piece.priceNote,
    availability: piece.availability,
    leadTime: piece.leadTime,
    story: piece.story,
    fromSlug: piece.room || 'collections',
    ...extra,
  };
}

/**
 * Shared closing navigation strip to the next offering in COLLECTION_ROOMS
 * plus a return link to the /collections/ hub.
 */
export function mountNextWorld(parent, currentSlug) {
  const idx = COLLECTION_ROOMS.findIndex((r) => r.slug === currentSlug);
  const next = COLLECTION_ROOMS[(idx + 1) % COLLECTION_ROOMS.length] || COLLECTION_ROOMS[0];
  const isArtRoom = next.slug === 'paintings';

  const media = isArtRoom
    ? framedArt(
        {
          image: next.image,
          imageAlt: next.imageAlt,
          frame: 'gold',
          hasMat: false,
        },
        { className: 'yw-next__art-frame' }
      )
    : localImg(next.image, next.imageAlt, 'yw-next__img');

  const section = createElement('section', { class: 'yw-next' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-next__top' }, [
        createElement('p', { class: 'yw-eyebrow' }, [
          `CONTINUE THROUGH THE HOUSE · ${next.index}`,
        ]),
        routeLink('/collections/', 'All 7 offerings', 'yw-next__hub'),
      ]),
      createElement('a', { href: resolveRoute(next.url), class: 'yw-next__card' }, [
        createElement('div', { class: 'yw-next__media' }, [media]),
        createElement('div', { class: 'yw-next__copy' }, [
          createElement('p', { class: 'yw-next__zone' }, [
            next.zone || 'NEXT ROOM',
            next.pieceCount ? ` · ${next.pieceCount} ${isArtRoom ? 'WORKS' : 'OFFERINGS'}` : ' · STUDIO SERVICE',
          ]),
          createElement('h2', { class: 'yw-next__title' }, [next.name]),
          createElement('p', { class: 'yw-next__concept' }, [next.concept]),
          createElement('span', { class: 'yw-next__cta' }, [
            isArtRoom ? 'Enter The Salon' : `Step into ${next.name}`,
          ]),
        ]),
      ]),
    ]),
  ]);
  parent.appendChild(section);
}

/**
 * Card-cascade entrance in the house reveal grammar: works hinge up from
 * the baseline like pieces being hung, then release all inline state.
 * Targets are marked data-yf-handled so the site-wide Measured Reveal
 * (scroll-reveal.js) never double-animates them. Visible by default in CSS.
 */
export function gentleReveal(section, selector, options = {}) {
  if (prefersReducedMotion()) return;
  try {
    const targets = Array.from(section.querySelectorAll(selector));
    if (!targets.length) return;
    targets.forEach((el) => {
      el.dataset.yfHandled = '1';
    });
    gsap.from(targets, {
      y: options.y ?? 32,
      autoAlpha: 0,
      rotationX: 6,
      transformOrigin: '50% 100%',
      duration: options.duration ?? 1.05,
      stagger: options.stagger ?? 0.08,
      ease: 'power3.out',
      clearProps: 'all',
      scrollTrigger: {
        trigger: section,
        start: 'top 88%',
        once: true,
      },
    });
  } catch {
    /* never leave content hidden if GSAP timeline fails */
    section.querySelectorAll(selector).forEach((el) => {
      el.style.opacity = '';
      el.style.visibility = '';
      el.style.transform = '';
    });
  }
}

/**
 * Room/photo image with intrinsic dimensions and a 600w-thumb srcset.
 * Prefer this over plain <img> for room photography so every photo carries
 * width/height (no CLS) and lazy-loads in production.
 */
export function roomImg(src, alt = '', className = '', options = {}) {
  const fullDims = mediaSize(src);
  const thumbPath = `/images/rooms/thumbs/${src.split('/').pop()}`;
  const thumbDims = mediaSize(thumbPath);
  const fullW = fullDims?.width || 1200;
  const fullH = fullDims?.height || 900;
  const thumbW = thumbDims?.width || 600;

  const srcset =
    options.srcset !== null && thumbDims
      ? `${asset(thumbPath)} ${thumbW}w, ${asset(src)} ${fullW}w`
      : options.srcset !== undefined
        ? options.srcset
        : undefined;

  return createElement('img', {
    src: asset(src),
    width: fullW,
    height: fullH,
    alt,
    class: className || undefined,
    loading: options.loading || 'lazy',
    decoding: 'async',
    ...(srcset ? { srcset } : {}),
    ...(options.sizes ? { sizes: options.sizes } : {}),
    ...(options.style ? { style: options.style } : {}),
  });
}
