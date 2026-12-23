/**
 * Yankee Furniture — Gallery Motion Reels (Dark Bento Cinema Strip)
 * Distinct design from both the light masonry still archive on /gallery/
 * and the theatre playlist Screening Room on /gallery/completed-projects/.
 * Features a lead ambient motion plate + stacked hover-preview reels
 * opening in the shared fullscreen cinema modal.
 */

import { createElement, on } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { GALLERY_FILMS } from '@data/gallery.js';
import { getCinemaModal } from '@components/shared/cinema-modal.js';
import { hasFinePointer, prefersReducedMotion } from '@utils/device.js';
import { gsap } from '@animations/gsap-config.js';

function createReelTile(film, isLead) {
  const offs = [];
  const modal = getCinemaModal();
  const reduced = prefersReducedMotion();

  const videoEl = createElement('video', {
    class: 'yfg-motion__video',
    src: film.src,
    poster: film.poster,
    muted: 'true',
    loop: 'true',
    playsinline: 'true',
    preload: 'metadata',
    'aria-hidden': 'true',
  });
  videoEl.muted = true;
  if (isLead && !reduced) {
    videoEl.setAttribute('autoplay', 'true');
  }

  const card = createElement(
    'button',
    {
      type: 'button',
      class: `yfg-motion__tile${isLead ? ' yfg-motion__tile--lead' : ''}`,
      'aria-label': `Watch ${film.title} (${film.duration})`,
    },
    [
      videoEl,
      createElement('span', { class: 'yfg-motion__scrim', 'aria-hidden': 'true' }),
      createElement('span', { class: 'yfg-motion__top' }, [
        createElement('span', { class: 'yfg-motion__code' }, [film.code]),
        createElement('span', { class: 'yfg-motion__dur' }, [film.duration]),
      ]),
      createElement('span', { class: 'yfg-motion__bottom' }, [
        createElement('span', { class: 'yfg-motion__meta' }, [`${film.category} · ${film.year}`]),
        createElement('span', { class: 'yfg-motion__title' }, [film.title]),
        isLead
          ? createElement('span', { class: 'yfg-motion__caption' }, [film.caption])
          : null,
        createElement('span', { class: 'yfg-motion__play-pill' }, [
          createElement('i', { class: 'ri-play-fill', 'aria-hidden': 'true' }),
          'Watch film',
        ]),
      ].filter(Boolean)),
    ]
  );

  if (isLead && !reduced) {
    videoEl.play().catch(() => {});
  }

  if (!isLead && hasFinePointer() && !reduced) {
    offs.push(
      on(card, 'pointerenter', () => {
        if (film.startTime > 0 && videoEl.readyState >= 1 && videoEl.currentTime < 0.5) {
          try {
            videoEl.currentTime = film.startTime;
          } catch {
            /* ignore */
          }
        }
        videoEl.play().catch(() => {});
      }),
      on(card, 'pointerleave', () => {
        videoEl.pause();
      })
    );
  }

  offs.push(
    on(card, 'click', () => {
      modal.open(
        {
          src: film.src,
          poster: film.poster,
          title: film.title,
          meta: `${film.code} · ${film.category} · ${film.year}`,
          note: film.caption,
          startTime: film.startTime || 0,
        },
        card
      );
    })
  );

  return {
    el: card,
    cleanup: () => {
      videoEl.pause();
      offs.forEach((fn) => fn());
    },
  };
}

/**
 * Mounts the Motion Reels section into the Gallery page.
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountGalleryMotionReels(parent) {
  const [leadFilm, ...sideFilms] = GALLERY_FILMS;
  const builtLead = createReelTile(leadFilm, true);
  const builtSides = sideFilms.map((f) => createReelTile(f, false));

  const section = createElement(
    'section',
    {
      class: 'yfg-motion',
      id: 'gallery-films',
      'aria-label': 'Gallery motion reels and walkthrough videos',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfg-motion__head' }, [
          createElement('div', {}, [
            createElement('p', { class: 'yf-eyebrow' }, ['MOVING ARCHIVE · 03 FILMS']),
            createElement('h2', { class: 'yfg-motion__heading' }, ['Spaces in motion.']),
          ]),
          createElement('div', { class: 'yfg-motion__aside' }, [
            createElement('p', { class: 'yfg-motion__intro' }, [
              'Short architectural reels captured on location — watch any film fullscreen, or step into our full Completed Projects screening room.',
            ]),
            createElement(
              'a',
              {
                href: resolveRoute('/gallery/completed-projects/#screening-room'),
                class: 'yfg-motion__link',
              },
              ['Open full screening room →']
            ),
          ]),
        ]),
        createElement('div', { class: 'yfg-motion__bento' }, [
          builtLead.el,
          createElement(
            'div',
            { class: 'yfg-motion__stack' },
            builtSides.map((s) => s.el)
          ),
        ]),
      ]),
    ]
  );

  // Place cleanly before the Commission Room dual-portal band if present
  const commissionEl = parent.querySelector('.yfg-commission');
  if (commissionEl) {
    parent.insertBefore(section, commissionEl);
  } else {
    parent.appendChild(section);
  }

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from([builtLead.el, ...builtSides.map((s) => s.el)], {
      autoAlpha: 0,
      y: 26,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 78%',
        once: true,
      },
    });
  });

  return () => {
    builtLead.cleanup();
    builtSides.forEach((s) => s.cleanup());
    mm.revert();
    section.remove();
  };
}
