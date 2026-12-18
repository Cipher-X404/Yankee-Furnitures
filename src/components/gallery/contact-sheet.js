/**
 * Yankee Furniture — Gallery S2–S3 (10-gallery.md)
 * The page is a photographer's contact sheet: frames grouped in strips with
 * film codes, greyscale until *exposed* (hover / scroll-into / focus).
 * Clicking a frame pulls the print — a dialog with caption, provenance links,
 * and prev/next. Filters dim non-matching frames without reflow.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { createFocusTrap, announce } from '@utils/accessibility.js';
import { prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { GALLERY_FRAMES, GALLERY_FILTERS } from '@data/gallery.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';

function roomHref(roomId) {
  const room = COLLECTION_ROOMS.find((r) => r.slug === roomId);
  return room ? room.url : '/gallery/completed-projects/';
}

/**
 * Mounts the contact sheet + filters + print dialog.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initContactSheet(parent) {
  const offs = [];
  let activeFilter = 'all';
  let activeIndex = -1;

  /* ---------- Print dialog ---------- */
  const printImg = createElement('img', { class: 'yf-print__img', alt: '' });
  const printCaption = createElement('p', { class: 'yf-print__caption' }, []);
  const printProvenance = createElement('p', { class: 'yf-print__prov yf-eyebrow' }, []);
  const printRoomLink = createElement('a', { class: 'yf-ensemble__link', href: '#' }, []);
  const printEnquireLink = createElement('a', { class: 'yf-ensemble__link', href: '#' }, []);
  const printCounter = createElement('p', { class: 'yf-print__counter yf-eyebrow' }, []);

  const printClose = createElement(
    'button',
    { type: 'button', class: 'yf-print__close', 'aria-label': 'Close the print' },
    ['CLOSE ✕']
  );
  const printPrev = createElement(
    'button',
    { type: 'button', class: 'yf-print__nav yf-print__nav--prev', 'aria-label': 'Previous frame' },
    ['←']
  );
  const printNext = createElement(
    'button',
    { type: 'button', class: 'yf-print__nav yf-print__nav--next', 'aria-label': 'Next frame' },
    ['→']
  );

  const printDialog = createElement(
    'div',
    {
      class: 'yf-print',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Print view',
      hidden: true,
    },
    [
      createElement('div', { class: 'yf-print__panel' }, [
        createElement('div', { class: 'yf-print__media' }, [printImg]),
        createElement('div', { class: 'yf-print__text' }, [
          printCounter,
          printCaption,
          printProvenance,
          createElement('div', { class: 'yf-print__links' }, [printRoomLink, printEnquireLink]),
        ]),
        printClose,
        printPrev,
        printNext,
      ]),
    ]
  );
  const focusTrap = createFocusTrap(printDialog, { onEscape: closePrint });

  function renderPrint(index) {
    const frame = visibleFrames[index];
    if (!frame) return;
    activeIndex = index;
    printImg.src = frame.image.replace('w=900', 'w=1600');
    printImg.srcset = unsplashSrcset(frame.image, [960, 1600]);
    printImg.sizes = '(min-width: 64rem) 60vw, 92vw';
    printImg.alt = frame.alt;
    printCaption.textContent = frame.caption;
    printProvenance.textContent = `FRAME ${frame.id.toUpperCase()} · STRIP ${frame.strip} · ${frame.date}`;
    printCounter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(visibleFrames.length).padStart(2, '0')}`;
    printRoomLink.href = resolveRoute(roomHref(frame.room));
    printRoomLink.textContent = frame.room === 'projects' ? 'Read the residencies →' : 'See the room →';
    printRoomLink.setAttribute('data-threshold-link', 'true');
    printEnquireLink.href = resolveRoute(
      buildEnquiryHref({ intent: 'piece', about: frame.piece || frame.caption, from: 'gallery' })
    );
    printEnquireLink.textContent = 'Enquire →';
  }

  function openPrint(index) {
    renderPrint(index);
    printDialog.hidden = false;
    document.body.classList.add('is-scroll-locked');
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        printDialog.querySelector('.yf-print__panel'),
        { autoAlpha: 0, scale: 0.92 },
        { autoAlpha: 1, scale: 1, duration: 0.55, ease: 'power3.out' }
      );
    }
    focusTrap.activate();
  }

  function closePrint() {
    focusTrap.deactivate();
    printDialog.hidden = true;
    document.body.classList.remove('is-scroll-locked');
    activeIndex = -1;
  }

  /* ---------- Frames + strips ---------- */
  const strips = [...new Set(GALLERY_FRAMES.map((frame) => frame.strip))];
  const frameEls = [];
  const visibleFrames = GALLERY_FRAMES.slice();

  const stripEls = strips.map((strip) => {
    const code = GALLERY_FRAMES.find((frame) => frame.strip === strip);
    const frames = GALLERY_FRAMES.filter((frame) => frame.strip === strip);
    const els = frames.map((frame) => {
      const indexInAll = GALLERY_FRAMES.indexOf(frame);
      const el = createElement(
        'button',
        {
          type: 'button',
          class: 'yf-frame',
          'data-frame': frame.id,
          'data-room': frame.room,
          'data-index': String(indexInAll),
          'aria-label': `${frame.caption} — open the print`,
        },
        [
          createElement('img', {
            src: frame.image,
            srcset: unsplashSrcset(frame.image),
            sizes: '(min-width: 64rem) 25vw, 50vw',
            alt: frame.alt,
            class: 'yf-frame__img',
            loading: 'lazy',
            decoding: 'async',
          }),
          createElement('span', { class: 'yf-frame__num' }, [`FRAME ${frame.id.toUpperCase()}`]),
          createElement('span', { class: 'yf-frame__cap' }, [frame.caption]),
        ]
      );
      frameEls.push(el);
      el.addEventListener('click', () => {
        const visibleIndex = visibleFrames.indexOf(frame);
        openPrint(visibleIndex >= 0 ? visibleIndex : 0);
      });
      return el;
    });

    return createElement('li', { class: 'yf-sheet__strip' }, [
      createElement('p', { class: 'yf-sheet__code yf-eyebrow' }, [
        `STRIP ${strip} · ${code.date}`,
      ]),
      createElement('div', { class: 'yf-sheet__frames' }, els),
    ]);
  });

  /* ---------- Filters (dim-light, no reflow) ---------- */
  const caption = createElement('p', { class: 'yf-materials__caption', 'aria-live': 'polite' }, [
    `${GALLERY_FRAMES.length} FRAMES ON THE SHEET.`,
  ]);

  const chipEls = GALLERY_FILTERS.map((filter) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: 'yf-chip yf-materials__chip',
        'aria-pressed': String(filter.id === 'all'),
        'data-filter': filter.id,
      },
      [filter.label]
    );

    btn.addEventListener('click', () => {
      activeFilter = filter.id;
      chipEls.forEach((chip) =>
        chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter') === activeFilter))
      );

      visibleFrames.length = 0;
      GALLERY_FRAMES.forEach((frame, index) => {
        const matches = activeFilter === 'all' || frame.room === activeFilter;
        frameEls[index].classList.toggle('is-dimmed', !matches);
        if (matches) visibleFrames.push(frame);
      });

      const label = GALLERY_FILTERS.find((f) => f.id === activeFilter).label;
      caption.textContent =
        activeFilter === 'all'
          ? `${GALLERY_FRAMES.length} FRAMES ON THE SHEET.`
          : `${visibleFrames.length} FRAMES · ${label.toUpperCase()}.`;
      announce(caption.textContent);
    });

    return btn;
  });

  /* ---------- Layout ---------- */
  const sheet = createElement('ol', { class: 'yf-sheet__strips' }, stripEls);

  const section = createElement(
    'section',
    { class: 'yf-room yf-sheet', 'aria-label': 'The contact sheet' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE SHEET · FRAMES FROM THE ARCHIVE']),
        createElement('div', { class: 'yf-chips' }, chipEls),
        caption,
        sheet,
      ]),
    ]
  );
  parent.appendChild(section);
  parent.appendChild(printDialog);

  /* ---------- Exposure (hover CSS / scroll-into / focus CSS) ---------- */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-exposed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );
  frameEls.forEach((el) => observer.observe(el));
  offs.push(() => observer.disconnect());

  /* ---------- Dialog nav ---------- */
  offs.push(on(printClose, 'click', closePrint));
  offs.push(
    on(printPrev, 'click', () => {
      const next = (activeIndex - 1 + visibleFrames.length) % visibleFrames.length;
      renderPrint(next);
    })
  );
  offs.push(
    on(printNext, 'click', () => {
      const next = (activeIndex + 1) % visibleFrames.length;
      renderPrint(next);
    })
  );
  offs.push(
    on(printDialog, 'click', (event) => {
      if (event.target === printDialog) closePrint();
    })
  );

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      gsap.set(stripEls, { autoAlpha: 0, y: 20 });
      gsap.to(stripEls, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: sheet, start: 'top 80%', once: true },
      });
      gsap.set(chipEls, { autoAlpha: 0, y: 12 });
      gsap.to(chipEls, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.05,
        scrollTrigger: { trigger: section, start: 'top 85%', once: true },
      });
    },
    () => {
      frameEls.forEach((el) => el.classList.add('is-exposed'));
    }
  );

  return () => {
    offs.forEach((off) => off());
    focusTrap.deactivate();
  };
}
