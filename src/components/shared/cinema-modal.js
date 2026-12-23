/**
 * Yankee Furniture — Shared Fullscreen Cinema Video Modal
 * Used by both Completed Projects (Screening Room & Residency Monographs)
 * and Gallery (Motion Reels). Keyboard accessible (Escape, Space).
 */

import { createElement, lockScroll, on, unlockScroll } from '@utils/dom.js';
import { createFocusTrap, announce } from '@utils/accessibility.js';
import { setSmoothScrollPaused } from '@animations/scroll-animations.js';
import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';

let modalInstance = null;

/**
 * Lazily creates (or reuses) a single document-scoped cinema screening modal.
 * @returns {{ open: (film: { src: string, poster?: string, title: string, meta?: string, note?: string, startTime?: number }, triggerEl?: Element | null) => void, close: () => void, destroy: () => void }}
 */
export function getCinemaModal() {
  if (modalInstance) return modalInstance;

  let lastTrigger = null;
  let isOpen = false;
  const offs = [];

  const titleEl = createElement('h2', { class: 'yfm-cinema__title', id: 'yfm-cinema-title' });
  const metaEl = createElement('p', { class: 'yfm-cinema__meta' });
  const noteEl = createElement('p', { class: 'yfm-cinema__note' });

  const videoEl = createElement('video', {
    class: 'yfm-cinema__video',
    controls: 'true',
    playsinline: 'true',
    preload: 'metadata',
  });

  const closeBtn = createElement(
    'button',
    { type: 'button', class: 'yfm-cinema__close', 'aria-label': 'Close video screening' },
    [
      createElement('span', {}, ['Close']),
      createElement('i', { class: 'ri-close-line', 'aria-hidden': 'true' }),
    ]
  );

  const backdrop = createElement('div', { class: 'yfm-cinema__backdrop' });

  const dialog = createElement(
    'div',
    {
      class: 'yfm-cinema',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'yfm-cinema-title',
      hidden: 'true',
    },
    [
      backdrop,
      createElement('div', { class: 'yfm-cinema__frame' }, [
        createElement('div', { class: 'yfm-cinema__bar' }, [
          createElement('div', { class: 'yfm-cinema__heading' }, [metaEl, titleEl]),
          closeBtn,
        ]),
        createElement('div', { class: 'yfm-cinema__stage' }, [videoEl]),
        noteEl,
      ]),
    ]
  );

  document.body.appendChild(dialog);
  const trap = createFocusTrap(dialog);

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    videoEl.pause();
    dialog.setAttribute('hidden', 'true');
    trap.deactivate();
    unlockScroll();
    setSmoothScrollPaused(false);
    announce('Video closed.');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  };

  const open = (film, triggerEl = null) => {
    if (!film?.src) return;
    lastTrigger = triggerEl || document.activeElement;
    isOpen = true;

    metaEl.textContent = film.meta || 'Screening Room · Owerri';
    titleEl.textContent = film.title || 'Project Walkthrough';
    noteEl.textContent = film.note || '';
    noteEl.hidden = !film.note;

    if (film.poster) {
      videoEl.setAttribute('poster', film.poster);
    } else {
      videoEl.removeAttribute('poster');
    }

    const desiredSrc = film.src;
    if (videoEl.getAttribute('src') !== desiredSrc) {
      videoEl.setAttribute('src', desiredSrc);
      videoEl.load();
    }

    const startTime = Number(film.startTime) || 0;
    const beginPlay = () => {
      try {
        if (startTime > 0 && videoEl.duration && startTime < videoEl.duration - 1) {
          videoEl.currentTime = startTime;
        }
      } catch {
        /* ignore seek errors before metadata */
      }
      videoEl.play().catch(() => {
        /* autoplay policy fallback: native controls remain ready */
      });
    };

    if (videoEl.readyState >= 1) {
      beginPlay();
    } else {
      videoEl.addEventListener('loadedmetadata', beginPlay, { once: true });
    }

    dialog.removeAttribute('hidden');
    lockScroll();
    setSmoothScrollPaused(true);
    trap.activate();
    announce(`Playing ${film.title}`);

    if (!prefersReducedMotion()) {
      gsap.fromTo(
        dialog.querySelector('.yfm-cinema__frame'),
        { autoAlpha: 0, y: 20, scale: 0.985 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out', overwrite: 'auto' }
      );
    }
    closeBtn.focus();
  };

  offs.push(
    on(closeBtn, 'click', close),
    on(backdrop, 'click', close),
    on(window, 'keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    })
  );

  modalInstance = {
    open,
    close,
    destroy: () => {
      close();
      offs.forEach((fn) => fn());
      dialog.remove();
      modalInstance = null;
    },
  };

  return modalInstance;
}
