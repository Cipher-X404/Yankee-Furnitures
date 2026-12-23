/**
 * Yankee Furniture — Gallery Archive Wall, Lightbox & Commission Room
 *
 * S2 — Archive Wall (light #F7F3EE)
 *   Sticky left rail (room filter + price band), searchable header and a
 *   Wall/Almanac view toggle. Masonry wall of prints that fall into place
 *   on a light table; indicative prices where one exists; no shop buttons.
 *   Each plate carries a save (bookmark) control — saved pieces persist
 *   in localStorage and surface in the corner counter.
 *
 *   Hover: a copper scan line sweeps the image and a one-line caption ghosts up.
 *
 *   Click: the lightbox — image filling the viewport with a quiet editorial bar
 *          (serial, room, date), an enquiry CTA deep-linked to the contact
 *          console, a save control, and prev/next navigation. A
 *          full-bleed mode drops the panel away entirely and shows a minimal
 *          bottom bar instead.
 *
 * S3 — The Commission Room (dark #0D0D0F) — unchanged design.
 *
 * Animations (always replayable, respects prefers-reduced-motion):
 *   - Clip-Path Reveal (top-to-bottom wipe) on every plate
 *   - Grayscale-to-colour on scroll enter / leave
 *   - Letter-Spacing open on eyebrow labels
 *   - Line-by-Line masked reveal on headings
 *   - Stagger fade-up on destination rows
 */

import { createElement, lockScroll, on, unlockScroll } from '@utils/dom.js';
import { withMotionGuard, refreshScrollTriggers } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { createFocusTrap, announce } from '@utils/accessibility.js';
import { prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { setSmoothScrollPaused } from '@animations/scroll-animations.js';
import { GALLERY_FRAMES, GALLERY_FILTERS, GALLERY_PORTALS } from '@data/gallery.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { ARTWORKS } from '@data/artworks.js';
import { framedArt, roomImg, asset } from '@components/collection-worlds/shared.js';
import { mediaSize } from '@data/media-dims.js';
import { formatNaira } from '@utils/format.js';
import { getWishlist, isWishlisted, toggleWishlistItem, WISHLIST_EVENT } from '@utils/wishlist.js';

const ART_BY_ID = new Map(ARTWORKS.map((art) => [art.id, art]));

/* Aspect-ratio rhythm for the masonry wall — cycles across 6 plates */
const PLATE_RATIOS = ['4/5', '3/4', '1/1', '4/5', '1/1', '3/4'];

/* Price bands for the rail — honest price classes only, unpriced frames are
   excluded when a band is selected */
const PRICE_BANDS = [
  { id: 'all',  label: 'All prices' },
  { id: 'le1m', label: '≤ ₦1M' },
  { id: 'mid',  label: '₦1M – 5M' },
  { id: 'gt5m', label: '> ₦5M' },
];

function inBand(price, bandId) {
  if (bandId === 'all') return true;
  if (typeof price !== 'number') return false;
  if (bandId === 'le1m') return price <= 1_000_000;
  if (bandId === 'mid') return price > 1_000_000 && price <= 5_000_000;
  if (bandId === 'gt5m') return price > 5_000_000;
  return true;
}

/* ------------------------------------------------------------------ helpers */
function roomHref(roomId) {
  const room = COLLECTION_ROOMS.find((r) => r.slug === roomId);
  return room ? room.url : '/gallery/completed-projects/';
}
function frameTitle(frame) {
  return frame.piece || frame.caption.split(' \u00b7 ')[0];
}
function roomLabel(roomId) {
  return GALLERY_FILTERS.find((f) => f.id === roomId)?.label || 'Archive';
}
function enquiryHref(frame) {
  return resolveRoute(
    buildEnquiryHref({ intent: 'piece', about: frameTitle(frame), from: 'gallery' })
  );
}
function frameDescription(frame) {
  const parts = [];
  if (frame.material) parts.push(frame.material + '.');
  if (frame.dimensions) parts.push('Dimensions: ' + frame.dimensions + '.');
  if (frame.availability) parts.push(frame.availability + '.');
  const title = frameTitle(frame);
  if (frame.alt && frame.alt !== title) parts.push(frame.alt);
  return parts.join('  ') || frame.caption;
}
function wishlistItemFor(frame) {
  return {
    key: frame.id,
    name: frameTitle(frame),
    roomLabel: roomLabel(frame.room),
    priceNote: frame.priceNote || '',
    price: typeof frame.price === 'number' ? frame.price : null,
    image: frame.image,
    alt: frame.alt || frameTitle(frame),
    url: '/gallery/',
  };
}
function matchesSearch(frame, q) {
  if (!q) return true;
  const art = frame.room === 'paintings' ? ART_BY_ID.get(frame.artId) : null;
  const hay = [
    frameTitle(frame),
    frame.caption,
    frame.material,
    frame.dimensions,
    frame.availability,
    frame.strip,
    frame.date,
    frame.alt,
    roomLabel(frame.room),
    art?.dimensions,
    art?.medium,
  ].filter(Boolean).join(' ').toLowerCase();
  return hay.includes(q);
}

/**
 * Mounts S2 Archive Wall + fullscreen lightbox + S3 Commission Room.
 * @param {HTMLElement} parent
 * @param {object} [options]
 * @returns {() => void}  cleanup function
 */
export function initGalleryArchive(parent, _options = {}) {
  const offs = [];
  let activeFilter = 'all';
  let activeBand = 'all';
  let activeSearch = '';
  let view = 'wall';
  let isFull = false;
  let activeIndex = -1;
  let lastTrigger = null;
  let dialogCtx = null;
  let visibleFrames = GALLERY_FRAMES.slice();

  /* ====================================================================
     SAVE BUTTONS — one builder, many spots, synced via the wishlist event
     ================================================================= */
  const saveBtnState = new Map(); // key -> [elements]

  function makeSaveButton(frame) {
    const key = frame.id;
    const btn = createElement('button', {
      type: 'button',
      class: 'yfg-save',
      'data-wishlist-key': key,
      'aria-pressed': 'false',
      'aria-label': 'Save this piece',
    }, [createElement('i', { class: 'ri-bookmark-line', 'aria-hidden': 'true' })]);
    const sync = () => {
      const saved = isWishlisted(key);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', String(saved));
      btn.setAttribute('aria-label', saved ? 'Remove from saved pieces' : 'Save this piece');
      const icon = btn.querySelector('i');
      if (icon) icon.className = saved ? 'ri-bookmark-fill' : 'ri-bookmark-line';
    };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWishlistItem(wishlistItemFor(frame));
    });
    btn.syncSaveState = sync;
    saveBtnState.set(key, btn);
    sync();
    return btn;
  }

  function syncAllSaveButtons() {
    saveBtnState.forEach((btn) => btn?.syncSaveState && btn.syncSaveState());
  }

  /* ====================================================================
     FULLSCREEN DESCRIPTION OVERLAY
     ================================================================= */
  const ovImg        = createElement('img',   { class: 'yfg-ov__img',      alt: '', decoding: 'async', loading: 'eager' });
  const ovSerial     = createElement('span',  { class: 'yfg-ov__serial' });
  const ovRoom       = createElement('span',  { class: 'yfg-ov__room' });
  const ovDate       = createElement('span',  { class: 'yfg-ov__date' });
  const ovTitle      = createElement('h2',    { class: 'yfg-ov__title', id: 'yfg-ov-title' });
  const ovDesc       = createElement('p',     { class: 'yfg-ov__desc' });
  const ovPrice      = createElement('p',     { class: 'yfg-ov__price', hidden: true });
  const ovRoomLink   = createElement('a',     { class: 'yfg-ov__link', href: resolveRoute('/collections/') });
  const ovEnqLink    = createElement('a',     { class: 'yfg-ov__cta', href: resolveRoute('/contact/') });
  const ovSave       = createElement('button', { type: 'button', class: 'yfg-ov__save', 'aria-pressed': 'false', 'aria-label': 'Save this piece' }, [
    createElement('i', { class: 'ri-bookmark-line', 'aria-hidden': 'true' }),
    createElement('span', { class: 'yfg-ov__save-label' }, ['Save piece']),
  ]);
  const ovCounter    = createElement('span',  { class: 'yfg-ov__counter' });
  const ovClose      = createElement('button',{ type: 'button', class: 'yfg-ov__close', 'aria-label': 'Close' }, [
    createElement('i', { class: 'ri-close-line', 'aria-hidden': 'true' }),
  ]);
  const ovFullBtn    = createElement('button',{ type: 'button', class: 'yfg-ov__full', 'aria-label': 'Enter full-screen view', 'aria-pressed': 'false' }, [
    createElement('i', { class: 'ri-fullscreen-line', 'aria-hidden': 'true' }),
  ]);
  const ovPrev       = createElement('button',{ type: 'button', class: 'yfg-ov__nav yfg-ov__nav--prev', 'aria-label': 'Previous image' }, [
    createElement('i', { class: 'ri-arrow-left-line', 'aria-hidden': 'true' }),
  ]);
  const ovNext       = createElement('button',{ type: 'button', class: 'yfg-ov__nav yfg-ov__nav--next', 'aria-label': 'Next image' }, [
    createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
  ]);

  /* Caption panel — slides in from the right */
  const ovPanel = createElement('div', { class: 'yfg-ov__panel' }, [
    createElement('div', { class: 'yfg-ov__panel-top' }, [ovSerial, ovRoom, ovDate]),
    ovTitle,
    ovDesc,
    ovPrice,
    createElement('div', { class: 'yfg-ov__panel-links' }, [ovRoomLink]),
    createElement('div', { class: 'yfg-ov__panel-actions' }, [ovEnqLink, ovSave]),
    createElement('div', { class: 'yfg-ov__panel-foot' }, [ovCounter]),
  ]);

  /* Full-bleed bar — shown only in full-screen mode */
  const ovFullTitle  = createElement('p', { class: 'yfg-ov__fullbar-title', id: 'yfg-ov-full-title' });
  const ovFullRoom   = createElement('span', { class: 'yfg-ov__fullbar-room' });
  const ovFullEnqLink = createElement('a', { class: 'yfg-ov__fullbar-cta', href: resolveRoute('/contact/') });
  const ovFullSave   = createElement('button', { type: 'button', class: 'yfg-ov__fullbar-save', 'aria-pressed': 'false', 'aria-label': 'Save this piece' }, [
    createElement('i', { class: 'ri-bookmark-line', 'aria-hidden': 'true' }),
  ]);
  const ovFullBar = createElement('div', { class: 'yfg-ov__fullbar', 'aria-label': 'Piece controls' }, [
    createElement('div', { class: 'yfg-ov__fullbar-meta' }, [ovFullRoom, ovFullTitle]),
    createElement('div', { class: 'yfg-ov__fullbar-acts' }, [
      ovFullEnqLink,
      ovFullSave,
      createElement('button', {
        type: 'button',
        class: 'yfg-ov__fullbar-exit',
        'aria-label': 'Exit full-screen view',
      }, [createElement('i', { class: 'ri-fullscreen-exit-line', 'aria-hidden': 'true' })]),
      ovClose,
    ]),
  ]);

  /* Image half */
  const ovArtHolder = createElement('div', { class: 'yfg-ov__art-holder', hidden: true });
  const ovMedia = createElement('div', { class: 'yfg-ov__media' }, [ovImg, ovArtHolder]);

  const overlay = createElement('div', {
    class: 'yfg-ov',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'yfg-ov-title',
    hidden: true,
  }, [ovMedia, ovPanel, ovFullBar, ovClose, ovPrev, ovNext, ovFullBtn]);

  const focusTrap = createFocusTrap(overlay, {
    onEscape: () => {
      if (isFull) { setFull(false); return; }
      closeOverlay();
    },
  });

  function currentFrame() {
    return visibleFrames[activeIndex] || null;
  }

  function renderOverlay(idx) {
    const frame = visibleFrames[idx];
    if (!frame) return;
    activeIndex = idx;
    const ovArt = frame.room === 'paintings' ? ART_BY_ID.get(frame.artId) : null;
    if (ovArt) {
      ovMedia.classList.add('yfg-ov__media--art');
      ovImg.style.display = 'none';
      ovImg.removeAttribute('src');
      ovArtHolder.hidden = false;
      ovArtHolder.replaceChildren(framedArt(ovArt, { loading: 'eager', srcset: null }));
    } else {
      ovMedia.classList.remove('yfg-ov__media--art');
      ovArtHolder.hidden = true;
      ovArtHolder.replaceChildren();
      ovImg.style.display = '';
      ovImg.src     = frame.image;
      ovImg.alt     = frame.alt;
    }
    ovSerial.textContent  = frame.strip;
    ovRoom.textContent    = roomLabel(frame.room);
    ovDate.textContent    = frame.date;
    ovFullRoom.textContent= roomLabel(frame.room);
    ovFullTitle.textContent = frameTitle(frame);
    ovTitle.textContent   = frameTitle(frame);
    ovDesc.textContent    = frameDescription(frame);
    if (typeof frame.price === 'number') {
      ovPrice.hidden = false;
      ovPrice.textContent =
        `${frame.priceNote || 'Indicative'} \u00b7 ${formatNaira(frame.price)}`;
    } else {
      ovPrice.hidden = true;
      ovPrice.textContent = '';
    }
    ovRoomLink.href        = resolveRoute(roomHref(frame.room));
    ovRoomLink.textContent = frame.room === 'projects'
      ? 'View interior directions'
      : 'Browse ' + roomLabel(frame.room);
    const enq = enquiryHref(frame);
    ovEnqLink.href        = enq;
    ovEnqLink.textContent = frame.room === 'projects'
      ? 'Enquire about a room'
      : 'Enquire about this piece';
    ovFullEnqLink.href        = enq;
    ovFullEnqLink.textContent = frame.room === 'projects'
      ? 'Enquire about a room'
      : 'Enquire about this piece';
    ovCounter.textContent =
      String(idx + 1).padStart(2, '0') + '\u2009/\u2009' + String(visibleFrames.length).padStart(2, '0');

    // Save controls for this frame
    const saved = isWishlisted(frame.id);
    syncOverlaySaveButtons(frame, saved);

    // Full-bleed aria: target the visible title
    overlay.setAttribute('aria-labelledby', isFull ? 'yfg-ov-full-title' : 'yfg-ov-title');
  }

  function syncOverlaySaveButtons(frame, saved) {
    [ovSave, ovFullSave].forEach((btn, i) => {
      const icon = btn?.querySelector('i');
      if (!btn) return;
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', String(saved));
      btn.setAttribute('aria-label', saved ? 'Remove from saved pieces' : 'Save this piece');
      if (icon) icon.className = saved ? 'ri-bookmark-fill' : 'ri-bookmark-line';
      const labelEl = btn.querySelector('.yfg-ov__save-label');
      if (labelEl) labelEl.textContent = saved ? 'Saved' : 'Save piece';
    });
    ovSave.dataset.wishlistKey = frame.id;
    ovFullSave.dataset.wishlistKey = frame.id;
    // Store the active frame so click handlers know which item to toggle
    ovSave.dataset.frame = 'active';
  }

  function toggleOverlaySave(e) {
    e?.stopPropagation();
    const frame = currentFrame();
    if (!frame) return;
    toggleWishlistItem(wishlistItemFor(frame));
    const saved = isWishlisted(frame.id);
    syncOverlaySaveButtons(frame, saved);
  }

  function setFull(next) {
    isFull = next;
    overlay.classList.toggle('yfg-ov--full', isFull);
    const targetTitle = isFull ? 'yfg-ov-full-title' : 'yfg-ov-title';
    overlay.setAttribute('aria-labelledby', targetTitle);
    ovFullBtn.setAttribute('aria-pressed', String(isFull));
    ovFullBtn.setAttribute('aria-label', isFull ? 'Exit full-screen view' : 'Enter full-screen view');
    const icon = ovFullBtn.querySelector('i');
    if (icon) icon.className = isFull ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line';
    overlay.querySelectorAll('.yfg-ov__fullbar-exit').forEach((b) => b.setAttribute('aria-label', isFull ? 'Exit full-screen view' : 'Enter full-screen view'));
    if (isFull) {
      const focusTarget = overlay.querySelector('.yfg-ov__fullbar-exit') || ovClose;
      focusTarget?.focus();
    } else {
      ovFullBtn.focus();
    }
  }

  function openOverlay(frame, trigger) {
    const idx = Math.max(0, visibleFrames.indexOf(frame));
    renderOverlay(idx);
    lastTrigger = trigger;
    setFull(false);
    overlay.hidden = false;
    lockScroll();
    setSmoothScrollPaused(true);

    if (!prefersReducedMotion()) {
      dialogCtx?.revert();
      dialogCtx = gsap.context(() => {
        gsap.fromTo(ovMedia,  { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.55, ease: 'power3.out' });
        gsap.fromTo(ovPanel, { autoAlpha: 0, x:  40 }, { autoAlpha: 1, x: 0, duration: 0.55, ease: 'power3.out', delay: 0.08 });
        gsap.fromTo(ovClose, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.4,  ease: 'power3.out', delay: 0.18 });
      }, overlay);
    }
    focusTrap.activate();
  }

  function closeOverlay() {
    focusTrap.deactivate();
    dialogCtx?.revert();
    dialogCtx = null;
    overlay.hidden = true;
    isFull = false;
    overlay.classList.remove('yfg-ov--full');
    unlockScroll();
    setSmoothScrollPaused(false);
    activeIndex = -1;
    if (lastTrigger?.isConnected) lastTrigger.focus();
    lastTrigger = null;
  }

  offs.push(on(ovClose, 'click', closeOverlay));
  offs.push(on(ovFullBtn, 'click', () => setFull(!isFull)));
  offs.push(on(ovSave, 'click', toggleOverlaySave));
  offs.push(on(ovFullSave, 'click', toggleOverlaySave));
  offs.push(on(overlay, 'click', (e) => {
    if (e.target.closest('.yfg-ov__fullbar-exit')) setFull(false);
  }));
  offs.push(on(ovPrev, 'click', () => {
    if (visibleFrames.length)
      renderOverlay((activeIndex - 1 + visibleFrames.length) % visibleFrames.length);
  }));
  offs.push(on(ovNext, 'click', () => {
    if (visibleFrames.length)
      renderOverlay((activeIndex + 1) % visibleFrames.length);
  }));
  offs.push(on(overlay, 'click', (e) => { if (e.target === overlay) closeOverlay(); }));
  offs.push(on(overlay, 'keydown', (e) => {
    if (e.key === 'ArrowLeft'  && visibleFrames.length > 1)
      renderOverlay((activeIndex - 1 + visibleFrames.length) % visibleFrames.length);
    else if (e.key === 'ArrowRight' && visibleFrames.length > 1)
      renderOverlay((activeIndex + 1) % visibleFrames.length);
    else if (e.key.toLowerCase() === 'f')
      setFull(!isFull);
  }));

  /* ====================================================================
     S2 — ARCHIVE WALL
     ================================================================= */

  /* Section header: eyebrow/heading/count + search + view toggle */
  const awEyebrow      = createElement('p',  { class: 'yfg-aw__eyebrow' }, ['Maker archive']);
  const awHeadingLine  = createElement('span', { class: 'yfh-line' }, ['Every room, every piece.']);
  const awHeading      = createElement('h2', { class: 'yfg-aw__heading', id: 'gallery-catalog-heading' }, [
    createElement('span', { class: 'yfh-line-mask' }, [awHeadingLine]),
  ]);
  const awCount = createElement('p', { class: 'yfg-aw__count', 'aria-live': 'polite' }, [
    GALLERY_FRAMES.length + '\u00a0works',
  ]);

  /* Search input */
  const searchInput = createElement('input', {
    type: 'search',
    class: 'yfg-aw__search',
    placeholder: 'Search the archive — name, material, dimensions…',
    'aria-label': 'Search the archive',
    'data-yfg-search': 'true',
  });
  const searchWrap = createElement('label', { class: 'yfg-aw__search-wrap' }, [
    createElement('i', { class: 'ri-search-line yfg-aw__search-icon', 'aria-hidden': 'true' }),
    searchInput,
  ]);

  /* View toggle */
  const viewWallBtn = createElement('button', {
    type: 'button', class: 'yfg-aw__view', 'data-view': 'wall', 'aria-pressed': 'true',
  }, ['Wall']);
  const viewAlmanacBtn = createElement('button', {
    type: 'button', class: 'yfg-aw__view', 'data-view': 'almanac', 'aria-pressed': 'false',
  }, ['Almanac']);
  const viewToggle = createElement('div', { class: 'yfg-aw__toggle', role: 'group', 'aria-label': 'Archive view' }, [viewWallBtn, viewAlmanacBtn]);

  const headerRight = createElement('div', { class: 'yfg-aw__header-right' }, [searchWrap, viewToggle]);

  /* Sticky left rail: room filter + price bands */
  const filterBtns = GALLERY_FILTERS.map((f) =>
    createElement('button', {
      type: 'button',
      class: 'yfg-aw__rail-btn' + (f.id === 'all' ? ' is-active' : ''),
      'data-filter-id': f.id,
      'aria-pressed': String(f.id === 'all'),
    }, [
      createElement('span', { class: 'yfg-aw__rail-label' }, [f.label]),
    ])
  );

  const bandBtns = PRICE_BANDS.map((b) =>
    createElement('button', {
      type: 'button',
      class: 'yfg-aw__band' + (b.id === 'all' ? ' is-active' : ''),
      'data-band-id': b.id,
      'aria-pressed': String(b.id === 'all'),
    }, [b.label])
  );

  const stickyRail = createElement('aside', { class: 'yfg-aw__rail', 'aria-label': 'Filter archive' }, [
    createElement('div', { class: 'yfg-aw__rail-inner' }, [
      createElement('p', { class: 'yfg-aw__rail-eyebrow' }, ['Filter by room']),
      createElement('nav', { class: 'yfg-aw__rail-btns', role: 'toolbar' }, filterBtns),
      awCount,
      createElement('hr', { class: 'yfg-aw__rail-rule' }),
      createElement('p', { class: 'yfg-aw__rail-eyebrow' }, ['Price']),
      createElement('div', { class: 'yfg-aw__bands', role: 'group', 'aria-label': 'Filter by price band' }, bandBtns),
      createElement('hr', { class: 'yfg-aw__rail-rule' }),
      createElement('p', { class: 'yfg-aw__rail-hint' }, [
        'Touch any photograph to read its story — save it to your list to come back to it.',
      ]),
    ]),
  ]);

  const wallHost = createElement('div', { class: 'yfg-aw__wall' });

  /* Almanac view — dense index */
  const almanacHost = createElement('div', { class: 'yfg-aw__almanac', hidden: true });

  const emptyState = createElement('div', { class: 'yfg-aw__empty', hidden: true }, [
    createElement('p', { class: 'yfg-aw__empty-eyebrow' }, ['No matches']),
    createElement('p', { class: 'yfg-aw__empty-line' }, ['Nothing in this view matches that search.']),
    createElement('button', { type: 'button', class: 'yfg-aw__empty-reset', 'data-yfg-reset': 'true' }, ['Clear search & filters']),
  ]);

  const archiveSection = createElement('section', {
    class: 'yf-room yf-room--light yfg-archive-wall',
    id: 'gallery-catalog',
    'aria-labelledby': 'gallery-catalog-heading',
  }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yfg-aw__header' }, [
        createElement('div', { class: 'yfg-aw__header-left' }, [awEyebrow, awHeading, awCount]),
        headerRight,
      ]),
      createElement('div', { class: 'yfg-aw__layout' }, [stickyRail, wallHost, almanacHost]),
      emptyState,
    ]),
  ]);

  /* Build plates: paintings always framed via framedArt with natural ratio and no overlays */
  function buildWall(frames) {
    const plates = frames.map((frame, i) => {
      const title = frameTitle(frame);
      const ratio = PLATE_RATIOS[i % PLATE_RATIOS.length];
      const art = frame.room === 'paintings' ? ART_BY_ID.get(frame.artId) : null;

      const mediaBtn = art
        ? createElement('button', {
            type: 'button',
            class: 'yfg-plate__trigger yfg-plate__trigger--art is-color',
            style: '--plate-ratio: auto',
            'aria-label': `Open ${title} in the gallery viewer`,
          }, [framedArt(art, { sizes: '(max-width: 767px) 70vw, (max-width: 1023px) 38vw, 24vw' })])
        : createElement(
            'button',
            {
              type: 'button',
              class: 'yfg-plate__trigger is-color',
              style: '--plate-ratio: ' + ratio,
              'data-cursor-text': 'VIEW',
              'aria-label': `View ${title} in the gallery archive`,
            },
            [
              createElement('img', {
                class: 'yfg-plate__img',
                src: frame.image,
                srcset: `${asset('/images/rooms/thumbs/' + frame.image.split('/').pop())} 600w, ${asset(frame.image)} ${(mediaSize(frame.image) || { width: 1200 }).width}w`,
                sizes: '(max-width: 767px) 88vw, (max-width: 1023px) 44vw, 24vw',
                width: (mediaSize(frame.image) || { width: 1200 }).width,
                height: (mediaSize(frame.image) || { height: 900 }).height,
                alt: frame.alt,
                loading: 'lazy',
                decoding: 'async',
              }),
              createElement('span', { class: 'yfg-plate__scan', 'aria-hidden': 'true' }),
              createElement('span', { class: 'yfg-plate__caption', 'aria-hidden': 'true' }, [title]),
            ]
          );

      mediaBtn.addEventListener('click', () => openOverlay(frame, mediaBtn));

      const saveBtn = makeSaveButton(frame);

      const mediaWrap = createElement('div', { class: 'yfg-plate__media' }, [mediaBtn, saveBtn]);

      return createElement('article', { class: art ? 'yfg-plate yfg-plate--art' : 'yfg-plate' }, [
        mediaWrap,
        createElement('div', { class: 'yfg-plate__body' }, [
          createElement('div', { class: 'yfg-plate__meta' }, [
            createElement('span', { class: 'yfg-plate__serial' }, [frame.strip]),
            createElement('span', { class: 'yfg-plate__cat' }, [roomLabel(frame.room)]),
          ]),
          createElement('h3', { class: 'yfg-plate__title' }, [title]),
          createElement('p', { class: 'yfg-plate__mat' }, [
            art ? `${art.dimensions} · ${art.medium}` : frame.material,
          ]),
          typeof frame.price === 'number'
            ? createElement('p', { class: 'yfg-plate__price' }, [
                createElement('span', { class: 'yfg-plate__price-note' }, [frame.priceNote || 'From']),
                createElement('span', { class: 'yfg-plate__price-value' }, [formatNaira(frame.price)]),
              ])
            : null,
        ]),
      ]);
    });

    wallHost.replaceChildren(...plates);
  }

  /* Build almanac rows — dense index of the same archive */
  function buildAlmanac(frames) {
    const rows = frames.map((frame) => {
      const title = frameTitle(frame);
      const art = frame.room === 'paintings' ? ART_BY_ID.get(frame.artId) : null;
      const thumb = art
        ? createElement('span', { class: 'yfg-alm__thumb yfg-alm__thumb--art' }, [
            framedArt(art, { sizes: '44px' }),
          ])
        : createElement('span', { class: 'yfg-alm__thumb' }, [
            createElement('img', { src: frame.image, alt: frame.alt, loading: 'lazy' }),
          ]);
      const row = createElement('article', { class: 'yfg-alm__row' }, [
        createElement('span', { class: 'yfg-alm__serial' }, [frame.strip]),
        createElement('button', {
          type: 'button',
          class: 'yfg-alm__open',
          'aria-label': `Open ${title} in the gallery viewer`,
        }, [
          thumb,
          createElement('span', { class: 'yfg-alm__info' }, [
            createElement('span', { class: 'yfg-alm__title' }, [title]),
            createElement('span', { class: 'yfg-alm__mat' }, [art ? `${art.dimensions} · ${art.medium}` : frame.material]),
          ]),
        ]),
        createElement('span', { class: 'yfg-alm__room' }, [roomLabel(frame.room)]),
        createElement('span', { class: 'yfg-alm__dims' }, [frame.dimensions || (art ? art.dimensions : '')]),
        createElement(
          'span',
          { class: 'yfg-alm__price' },
          typeof frame.price === 'number'
            ? [
                createElement('span', { class: 'yfg-alm__price-note' }, [frame.priceNote || 'From']),
                createElement('span', { class: 'yfg-alm__price-value' }, [formatNaira(frame.price)]),
              ]
            : ['—'],
        ),
        makeSaveButton(frame),
      ]);
      const openBtn = row.querySelector('.yfg-alm__open');
      openBtn.addEventListener('click', () => openOverlay(frame, openBtn));
      return row;
    });

    almanacHost.replaceChildren(...rows);
  }

  function renderArchive() {
    visibleFrames = GALLERY_FRAMES.filter((f) => {
      if (activeFilter !== 'all' && f.room !== activeFilter) return false;
      if (activeBand !== 'all' && !inBand(f.price, activeBand)) return false;
      if (activeSearch && !matchesSearch(f, activeSearch)) return false;
      return true;
    });

    const lbl = GALLERY_FILTERS.find((f) => f.id === activeFilter)?.label || 'All';
    const parts = [`${visibleFrames.length}\u00a0${visibleFrames.length === 1 ? 'work' : 'works'}`];
    if (activeFilter !== 'all') parts.push('in ' + lbl);
    if (activeBand !== 'all') parts.push(PRICE_BANDS.find((b) => b.id === activeBand)?.label || '');
    if (activeSearch) parts.push(`“${activeSearch}”`);
    awCount.textContent = parts.join(' · ');

    emptyState.hidden = visibleFrames.length > 0;
    if (visibleFrames.length === 0) {
      wallHost.replaceChildren();
      almanacHost.replaceChildren();
      // keep both hosts hidden so an empty state shows cleanly
      wallHost.hidden = true;
      almanacHost.hidden = true;
    } else {
      emptyState.hidden = true;
      if (view === 'wall') {
        wallHost.hidden = false;
        almanacHost.hidden = true;
        buildWall(visibleFrames);
      } else {
        wallHost.hidden = true;
        almanacHost.hidden = false;
        buildAlmanac(visibleFrames);
      }
    }

    // Sync every save button that exists for the currently-visible frames
    syncAllSaveButtons();
    announce(awCount.textContent);
    window.requestAnimationFrame(() => refreshScrollTriggers());
  }

  function setView(next) {
    if (next === view) return;
    view = next;
    viewWallBtn.classList.toggle('is-active', view === 'wall');
    viewWallBtn.setAttribute('aria-pressed', String(view === 'wall'));
    viewAlmanacBtn.classList.toggle('is-active', view === 'almanac');
    viewAlmanacBtn.setAttribute('aria-pressed', String(view === 'almanac'));
    renderArchive();
  }

  /* ===== WIRING ===== */
  offs.push(on(viewWallBtn, 'click', () => setView('wall')));
  offs.push(on(viewAlmanacBtn, 'click', () => setView('almanac')));

  offs.push(on(searchInput, 'input', (e) => {
    activeSearch = e.target.value.trim().toLowerCase();
    renderArchive();
  }));

  offs.push(on(window, WISHLIST_EVENT, () => syncAllSaveButtons()));

  filterBtns.forEach((btn) => {
    offs.push(on(btn, 'click', () => {
      const nextId = btn.dataset.filterId;
      if (!nextId || nextId === activeFilter) return;
      activeFilter = nextId;
      filterBtns.forEach((other) => {
        const match = other === btn;
        other.classList.toggle('is-active', match);
        other.setAttribute('aria-pressed', String(match));
      });
      renderArchive();
    }));
  });

  bandBtns.forEach((btn) => {
    offs.push(on(btn, 'click', () => {
      const nextBand = btn.dataset.bandId;
      if (!nextBand || nextBand === activeBand) return;
      activeBand = nextBand;
      bandBtns.forEach((other) => {
        const match = other === btn;
        other.classList.toggle('is-active', match);
        other.setAttribute('aria-pressed', String(match));
      });
      renderArchive();
    }));
  });

  // Reset button in the empty state
  offs.push(on(emptyState, 'click', (e) => {
    if (!e.target.closest('[data-yfg-reset]')) return;
    activeSearch = '';
    searchInput.value = '';
    activeBand = 'all';
    bandBtns.forEach((b) => {
      const match = b.dataset.bandId === 'all';
      b.classList.toggle('is-active', match);
      b.setAttribute('aria-pressed', String(match));
    });
    activeFilter = 'all';
    filterBtns.forEach((b) => {
      const match = b.dataset.filterId === 'all';
      b.classList.toggle('is-active', match);
      b.setAttribute('aria-pressed', String(match));
    });
    renderArchive();
    searchInput.focus();
  }));

  /* ====================================================================
     S3 — THE COMMISSION ROOM
     ================================================================= */
  const [showroomPortal, projectsPortal] = GALLERY_PORTALS;

  const atmosImg = roomImg(showroomPortal.image, showroomPortal.alt, 'yfg-cr__atmos-img', {
    sizes: '(max-width: 767px) 100vw, 50vw',
  });

  const atmosCard = createElement('div', { class: 'yfg-cr__atmos-card' }, [
    createElement('p',  { class: 'yfg-cr__atmos-label' }, ['01\u2009/\u2009The Showroom']),
    createElement('p',  { class: 'yfg-cr__atmos-addr'  }, ['24 Egbu Road, Owerri']),
    createElement('p',  { class: 'yfg-cr__atmos-hours' }, ['Mon\u2013Sat\u20099am\u20136pm']),
    createElement('a',  {
      href: resolveRoute(showroomPortal.href),
      class: 'yfg-cr__atmos-cta',
      'data-cursor-magnetic': 'true',
    }, ['Plan your visit\u2009', createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' })]),
  ]);

  const atmosHalf = createElement('div', { class: 'yfg-cr__atmos' }, [atmosImg, atmosCard]);

  /* Right column */
  const crAmbient = createElement('span', { class: 'yfg-cr__ambient-num', 'aria-hidden': 'true' }, ['02']);
  const crLine    = createElement('span', { class: 'yfh-line' }, ['Step inside the house.']);
  const crHeading = createElement('h2',  { class: 'yfg-cr__heading' }, [
    createElement('span', { class: 'yfh-line-mask' }, [crLine]),
  ]);
  const crIntro = createElement('p', { class: 'yfg-cr__intro' }, [
    'Two ways in. Visit the showroom on 24 Egbu Road, or browse interior directions and design schemes in our projects archive.',
  ]);

  function makeDestRow(portal, num) {
    return createElement('a', {
      href: resolveRoute(portal.href),
      class: 'yfg-cr__dest',
      'data-cursor-text': 'ENTER',
    }, [
      createElement('div', { class: 'yfg-cr__dest-left' }, [
        createElement('span', { class: 'yfg-cr__dest-num' },   [num]),
        createElement('span', { class: 'yfg-cr__dest-label' }, [portal.label]),
      ]),
      createElement('div', { class: 'yfg-cr__dest-right' }, [
        createElement('strong', { class: 'yfg-cr__dest-title' }, [portal.title]),
        createElement('p',      { class: 'yfg-cr__dest-copy'  }, [portal.copy]),
      ]),
      createElement('span', { class: 'yfg-cr__dest-arrow' }, [
        createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
      ]),
    ]);
  }

  const dest1 = makeDestRow(showroomPortal, '01');
  const dest2 = makeDestRow(projectsPortal, '02');

  const crCol = createElement('div', { class: 'yfg-cr__col' }, [
    crAmbient,
    crHeading,
    crIntro,
    createElement('div', { class: 'yfg-cr__dests' }, [
      dest1,
      createElement('div', { class: 'yfg-cr__dest-divider' }),
      dest2,
    ]),
  ]);

  const commissionSection = createElement('section', {
    class: 'yf-room yfg-commission',
    'aria-label': 'Visit our showroom or see completed projects',
  }, [
    createElement('div', { class: 'yfg-cr__inner' }, [atmosHalf, crCol]),
  ]);

  /* ====================================================================
     MOUNT
     ================================================================= */
  parent.appendChild(archiveSection);
  parent.appendChild(commissionSection);
  parent.appendChild(overlay);

  renderArchive();

  /* ====================================================================
     ENTRANCE ANIMATIONS
     ================================================================= */
  withMotionGuard(
    () => {
      gsap.from([archiveSection.querySelector('.yfg-aw__header'), stickyRail], {
        y: 16,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: archiveSection, start: 'top 90%', once: true },
      });

      gsap.from([crIntro, dest1, dest2], {
        y: 14,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: commissionSection, start: 'top 90%', once: true },
      });

      offs.push(initMagneticTargets(commissionSection));
    },
    () => {}
  );

  return () => {
    offs.forEach((fn) => fn?.());
    focusTrap.deactivate();
    dialogCtx?.revert();
    dialogCtx = null;
    unlockScroll();
    saveBtnState.clear();
    archiveSection.remove();
    commissionSection.remove();
    overlay.remove();
  };
}
