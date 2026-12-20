/**
 * Yankee Furniture — Gallery Archive Wall, Lightbox & Commission Room
 *
 * S2 — Archive Wall (light #F7F3EE)
 *   Sticky left-rail category filter. Masonry wall of photographs that fall
 *   into place like prints being set down on a light table. No prices,
 *   no shop buttons — pure visual archive.
 *
 *   Hover: a copper scan line sweeps the image top-to-bottom and a one-line
 *   caption ghosts up from the bottom edge.
 *
 *   Click: a full-screen takeover where the image fills the left two-thirds
 *   and an editorial caption panel slides in from the right — serial number,
 *   room category, material note, long descriptive prose pulled from alt/
 *   caption, and two text links (browse room + enquire). No prices anywhere.
 *
 * S3 — The Commission Room (dark #0D0D0F)
 *   Cinematic 50/50 split. Left: parallax atmosphere photograph behind a
 *   frosted-glass address card. Right: dark editorial column with an
 *   oversized ambient room number, masked heading reveal, and two stacked
 *   destination rows (Showroom / Completed Projects).
 *
 * Animations (always replayable, respects prefers-reduced-motion):
 *   - Clip-Path Reveal (top-to-bottom wipe) on every plate
 *   - Grayscale-to-colour on scroll enter / leave
 *   - Letter-Spacing open on eyebrow labels
 *   - Line-by-Line masked reveal on headings
 *   - rotateX drop-in on archive plates
 *   - Parallax scrub on Commission Room atmosphere image
 *   - Stagger fade-up on destination rows
 */

import { createElement, lockScroll, on, unlockScroll } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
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
/**
 * Build a richer prose description from the frame data.
 * Falls back gracefully if fields are sparse.
 */
function frameDescription(frame) {
  const parts = [];
  if (frame.material) parts.push(frame.material + '.');
  if (frame.dimensions) parts.push('Dimensions: ' + frame.dimensions + '.');
  if (frame.availability) parts.push(frame.availability + '.');
  // Add the alt text as a natural-language observation if it differs from the title
  const title = frameTitle(frame);
  if (frame.alt && frame.alt !== title) parts.push(frame.alt);
  return parts.join('  ') || frame.caption;
}

/* Aspect-ratio rhythm for the masonry wall — cycles across 6 plates */
const PLATE_RATIOS = ['4/5', '3/4', '1/1', '4/5', '1/1', '3/4'];

/**
 * Mounts S2 Archive Wall + fullscreen description lightbox + S3 Commission Room.
 * @param {HTMLElement} parent
 * @param {object} [options]
 * @returns {() => void}  cleanup function
 */
export function initGalleryArchive(parent, _options = {}) {
  const offs = [];
  let activeFilter = 'all';
  let activeIndex = -1;
  let lastTrigger = null;
  let dialogCtx = null;
  let visibleFrames = GALLERY_FRAMES.slice();

  /* ====================================================================
     FULLSCREEN DESCRIPTION OVERLAY
     ================================================================= */
  const ovImg        = createElement('img',   { class: 'yfg-ov__img',      alt: '', decoding: 'async', loading: 'eager' });
  const ovSerial     = createElement('span',  { class: 'yfg-ov__serial' });
  const ovRoom       = createElement('span',  { class: 'yfg-ov__room' });
  const ovDate       = createElement('span',  { class: 'yfg-ov__date' });
  const ovTitle      = createElement('h2',    { class: 'yfg-ov__title', id: 'yfg-ov-title' });
  const ovDesc       = createElement('p',     { class: 'yfg-ov__desc' });
  const ovRoomLink   = createElement('a',     { class: 'yfg-ov__link', href: '#' });
  const ovEnqLink    = createElement('a',     { class: 'yfg-ov__link', href: '#' });
  const ovCounter    = createElement('span',  { class: 'yfg-ov__counter' });
  const ovClose      = createElement('button',{ type: 'button', class: 'yfg-ov__close', 'aria-label': 'Close' }, [
    createElement('i', { class: 'ri-close-line', 'aria-hidden': 'true' }),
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
    createElement('div', { class: 'yfg-ov__panel-links' }, [ovRoomLink, ovEnqLink]),
    createElement('div', { class: 'yfg-ov__panel-foot' }, [ovCounter]),
  ]);

  /* Image half */
  const ovMedia = createElement('div', { class: 'yfg-ov__media' }, [ovImg]);

  const overlay = createElement('div', {
    class: 'yfg-ov',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'yfg-ov-title',
    hidden: true,
  }, [ovMedia, ovPanel, ovClose, ovPrev, ovNext]);

  const focusTrap = createFocusTrap(overlay, { onEscape: closeOverlay });

  function renderOverlay(idx) {
    const frame = visibleFrames[idx];
    if (!frame) return;
    activeIndex   = idx;
    ovImg.src     = frame.image;
    ovImg.alt     = frame.alt;
    ovSerial.textContent  = frame.strip;
    ovRoom.textContent    = roomLabel(frame.room);
    ovDate.textContent    = frame.date;
    ovTitle.textContent   = frameTitle(frame);
    ovDesc.textContent    = frameDescription(frame);
    ovRoomLink.href       = resolveRoute(roomHref(frame.room));
    ovRoomLink.textContent = frame.room === 'projects'
      ? 'View all completed projects \u2192'
      : 'Browse ' + roomLabel(frame.room) + ' \u2192';
    ovEnqLink.href        = enquiryHref(frame);
    ovEnqLink.textContent = frame.room === 'projects'
      ? 'Enquire about a commission \u2192'
      : 'Enquire about this piece \u2192';
    ovCounter.textContent =
      String(idx + 1).padStart(2, '0') + '\u2009/\u2009' + String(visibleFrames.length).padStart(2, '0');
  }

  function openOverlay(frame, trigger) {
    const idx = Math.max(0, visibleFrames.indexOf(frame));
    renderOverlay(idx);
    lastTrigger = trigger;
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
    unlockScroll();
    setSmoothScrollPaused(false);
    activeIndex = -1;
    if (lastTrigger?.isConnected) lastTrigger.focus();
    lastTrigger = null;
  }

  offs.push(on(ovClose, 'click', closeOverlay));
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
  }));

  /* ====================================================================
     S2 — ARCHIVE WALL
     ================================================================= */

  /* Section header */
  const awEyebrow      = createElement('p',  { class: 'yfg-aw__eyebrow' }, ['The Maker\u2019s Archive']);
  const awHeadingLine  = createElement('span', { class: 'yfh-line' }, ['Every room,\nevery piece.']);
  const awHeading      = createElement('h2', { class: 'yfg-aw__heading', id: 'gallery-catalog-heading' }, [
    createElement('span', { class: 'yfh-line-mask' }, [awHeadingLine]),
  ]);
  const awCount = createElement('p', { class: 'yfg-aw__count', 'aria-live': 'polite' }, [
    GALLERY_FRAMES.length + '\u00a0works',
  ]);

  /* Sticky left-rail filter */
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

  const stickyRail = createElement('aside', { class: 'yfg-aw__rail', 'aria-label': 'Filter archive by room' }, [
    createElement('div', { class: 'yfg-aw__rail-inner' }, [
      createElement('p', { class: 'yfg-aw__rail-eyebrow' }, ['Filter by room']),
      createElement('nav', { class: 'yfg-aw__rail-btns', role: 'toolbar' }, filterBtns),
      awCount,
      createElement('hr', { class: 'yfg-aw__rail-rule' }),
      createElement('p', { class: 'yfg-aw__rail-hint' }, [
        'Touch any photograph to read its story.',
      ]),
    ]),
  ]);

  const wallHost = createElement('div', { class: 'yfg-aw__wall' });

  const archiveSection = createElement('section', {
    class: 'yf-room yf-room--light yfg-archive-wall',
    id: 'gallery-catalog',
    'aria-labelledby': 'gallery-catalog-heading',
  }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yfg-aw__header' }, [awEyebrow, awHeading]),
      createElement('div', { class: 'yfg-aw__layout' }, [stickyRail, wallHost]),
    ]),
  ]);

  /* Build plates ------------------------------------------------------ */
  function buildWall(frames) {
    const plates = frames.map((frame, i) => {
      const title = frameTitle(frame);
      const ratio = PLATE_RATIOS[i % PLATE_RATIOS.length];

      const img = createElement('img', {
        class: 'yfg-plate__img',
        src: frame.image,
        srcset: unsplashSrcset(frame.image),
        sizes: '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 29vw',
        alt: frame.alt,
        loading: 'lazy',
        decoding: 'async',
      });

      /* Copper scan line + ghost caption that appear on hover */
      const scan    = createElement('span', { class: 'yfg-plate__scan',    'aria-hidden': 'true' });
      const caption = createElement('span', { class: 'yfg-plate__caption', 'aria-hidden': 'true' }, [title]);

      const mediaBtn = createElement('button', {
        type: 'button',
        class: 'yfg-plate__trigger',
        style: '--plate-ratio: ' + ratio,
        'data-cursor-text': 'VIEW',
        'aria-label': 'Read the story of ' + title,
      }, [img, scan, caption]);

      mediaBtn.addEventListener('click', () => openOverlay(frame, mediaBtn));

      /* Below-image text — serial, room, one-line descriptor. No price. */
      const plate = createElement('article', { class: 'yfg-plate' }, [
        mediaBtn,
        createElement('div', { class: 'yfg-plate__body' }, [
          createElement('div', { class: 'yfg-plate__meta' }, [
            createElement('span', { class: 'yfg-plate__serial' }, [frame.strip]),
            createElement('span', { class: 'yfg-plate__cat'    }, [roomLabel(frame.room)]),
          ]),
          createElement('h3', { class: 'yfg-plate__title' }, [title]),
          createElement('p',  { class: 'yfg-plate__mat'   }, [frame.material]),
        ]),
      ]);

      return plate;
    });

    wallHost.replaceChildren(...plates);

    withMotionGuard(
      () => {
        plates.forEach((plate) => {
          const trigger = plate.querySelector('.yfg-plate__trigger');
          gsap.set(plate,   { autoAlpha: 0, y: 36, rotateX: 5 });
          gsap.set(trigger, { clipPath: 'inset(100% 0% 0% 0%)' });
          gsap.timeline({
            scrollTrigger: {
              trigger: plate,
              start: 'top 92%',
              toggleActions: 'play none none reset',
              onEnter:     () => trigger.classList.add('is-color'),
              onEnterBack: () => trigger.classList.add('is-color'),
              onLeaveBack: () => trigger.classList.remove('is-color'),
            },
          })
            .to(plate,   { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.72, ease: 'power3.out' }, 0)
            .to(trigger, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.78, ease: 'power3.out' }, 0.06);
        });
      },
      () => {
        plates.forEach((p) => {
          p.style.opacity = '1';
          p.querySelector('.yfg-plate__trigger')?.classList.add('is-color');
        });
      }
    );
  }

  function renderArchive() {
    visibleFrames = activeFilter === 'all'
      ? GALLERY_FRAMES.slice()
      : GALLERY_FRAMES.filter((f) => f.room === activeFilter);

    const lbl = GALLERY_FILTERS.find((f) => f.id === activeFilter)?.label || 'All';
    awCount.textContent = activeFilter === 'all'
      ? visibleFrames.length + '\u00a0works'
      : visibleFrames.length + '\u00a0in\u00a0' + lbl;

    buildWall(visibleFrames);
    announce(awCount.textContent);
    window.requestAnimationFrame(() => refreshScrollTriggers());
  }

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

  /* ====================================================================
     S3 — THE COMMISSION ROOM
     ================================================================= */
  const [showroomPortal, projectsPortal] = GALLERY_PORTALS;

  const atmosImg = createElement('img', {
    class: 'yfg-cr__atmos-img',
    src: showroomPortal.image,
    srcset: unsplashSrcset(showroomPortal.image),
    sizes: '(max-width: 767px) 100vw, 50vw',
    alt: showroomPortal.alt,
    loading: 'lazy',
    decoding: 'async',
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
  const crLine    = createElement('span', { class: 'yfh-line' }, ['Step inside\nor go further.']);
  const crHeading = createElement('h2',  { class: 'yfg-cr__heading' }, [
    createElement('span', { class: 'yfh-line-mask' }, [crLine]),
  ]);
  const crIntro = createElement('p', { class: 'yfg-cr__intro' }, [
    'Two ways in. The showroom sits at 24 Egbu Road. Completed homes and commissions live in the archive.',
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
    'aria-label': 'Visit our showroom or explore completed projects',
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
      /* Archive wall header */
      gsap.set(awEyebrow,    { opacity: 0, letterSpacing: '0.3em' });
      gsap.set(awHeadingLine, { yPercent: 110 });
      gsap.set(stickyRail,   { autoAlpha: 0, x: -20 });

      gsap.timeline({
        scrollTrigger: { trigger: archiveSection, start: 'top 88%', toggleActions: 'play none none reset' },
      })
        .to(awEyebrow,     { opacity: 1, letterSpacing: '0.16em', duration: 0.7,  ease: 'power3.out' }, 0)
        .to(awHeadingLine, { yPercent: 0,                          duration: 0.88, ease: 'power3.out' }, 0.1)
        .to(stickyRail,    { autoAlpha: 1, x: 0,                   duration: 0.7,  ease: 'power3.out' }, 0.22);

      /* Commission room */
      gsap.set(atmosImg,  { scale: 1.08 });
      gsap.set(atmosCard, { autoAlpha: 0, y: 24 });
      gsap.set(crLine,    { yPercent: 110 });
      gsap.set(crIntro,   { autoAlpha: 0, y: 16 });
      gsap.set([dest1, dest2], { autoAlpha: 0, y: 22 });

      gsap.timeline({
        scrollTrigger: { trigger: commissionSection, start: 'top 82%', toggleActions: 'play none none reset' },
      })
        .to(atmosImg,  { scale: 1,    duration: 1.2,  ease: 'power3.out' },            0)
        .to(atmosCard, { autoAlpha: 1, y: 0, duration: 0.72, ease: 'power3.out' },     0.3)
        .to(crLine,    { yPercent: 0,  duration: 0.85, ease: 'power3.out' },            0.14)
        .to(crIntro,   { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power3.out' },     0.3)
        .to([dest1, dest2], { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.12, ease: 'power3.out' }, 0.42);

      gsap.to(atmosImg, {
        yPercent: -12, ease: 'none',
        scrollTrigger: { trigger: commissionSection, start: 'top bottom', end: 'bottom top', scrub: 1.4 },
      });

      offs.push(initMagneticTargets(commissionSection));
    },
    () => {
      atmosCard.style.opacity = '1';
      dest1.style.opacity     = '1';
      dest2.style.opacity     = '1';
    }
  );

  return () => {
    offs.forEach((fn) => fn?.());
    focusTrap.deactivate();
    dialogCtx?.revert();
    dialogCtx = null;
    unlockScroll();
    archiveSection.remove();
    commissionSection.remove();
    overlay.remove();
  };
}
