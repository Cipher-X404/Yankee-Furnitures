/**
 * Yankee Furniture — Home S4: Shop by Room Interactive Directory (Dark Room)
 * Full-width hairline index of every department with floating Image Preview Cursor
 * and paired desktop architectural showcase frame.
 * Animations (ANIMATIONS.md):
 *   - Line-by-Line Reveal (§4.4) on heading
 *   - Masked Text Reveal (§4.2) on directory rows
 *   - Image Preview Cursor (§1) across room rows (data-cursor-preview)
 *   - Grayscale-to-Color Reveal (§3.10) on paired preview photograph
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { HOME_DEPARTMENTS } from '@data/home-store.js';

export function initRoomDirectory(parent) {
  const eyebrowEl = createElement('p', { class: 'yfh-eyebrow' }, [
    '03 / Browse by Room & Discipline',
  ]);

  const titleEl = createElement('h2', { class: 'yfh-directory__title' }, [
    createElement('span', { class: 'yfh-line-mask' }, [
      createElement('span', { class: 'yfh-line' }, ['Every room,']),
    ]),
    createElement('span', { class: 'yfh-line-mask' }, [
      createElement('span', { class: 'yfh-line' }, ['priced & composed.']),
    ]),
  ]);

  const initialRoom = HOME_DEPARTMENTS[0];
  const previewImg = createElement('img', {
    src: initialRoom.image,
    srcset: unsplashSrcset(initialRoom.image),
    sizes: '(max-width: 1023px) 100vw, 38vw',
    alt: initialRoom.alt,
    class: 'yfh-directory__preview-img',
    loading: 'lazy',
    decoding: 'async',
  });
  const previewCountEl = createElement('span', { class: 'yfh-directory__preview-count' }, [
    initialRoom.count,
  ]);
  const previewNameEl = createElement('span', { class: 'yfh-directory__preview-name' }, [
    initialRoom.name,
  ]);

  const previewFrame = createElement('div', { class: 'yfh-directory__preview-frame' }, [
    previewImg,
  ]);

  const previewWrap = createElement('aside', { class: 'yfh-directory__preview', 'aria-hidden': 'true' }, [
    previewFrame,
    createElement('div', { class: 'yfh-directory__preview-meta' }, [
      previewNameEl,
      previewCountEl,
    ]),
  ]);

  const rows = HOME_DEPARTMENTS.map((room, idx) =>
    createElement('li', { class: 'yfh-dir-row' }, [
      createElement(
        'a',
        {
          href: resolveRoute(room.url),
          class: `yfh-dir-row__link${idx === 0 ? ' is-current' : ''}`,
          'data-room-index': String(idx),
          'data-cursor-preview': room.image,
        },
        [
          createElement('span', { class: 'yfh-dir-row__index' }, [room.index]),
          createElement('span', { class: 'yfh-dir-row__body' }, [
            createElement('span', { class: 'yfh-dir-row__name' }, [room.name]),
            createElement('span', { class: 'yfh-dir-row__sub' }, [room.subtitle]),
          ]),
          createElement('span', { class: 'yfh-dir-row__count' }, [room.count]),
          createElement('i', { class: 'ri-arrow-right-up-line yfh-dir-row__arrow', 'aria-hidden': 'true' }),
        ]
      ),
    ])
  );

  const listEl = createElement('ul', { class: 'yfh-dir-list', role: 'list' }, rows);

  const section = createElement(
    'section',
    {
      class: 'yf-room yfh-directory',
      id: 'rooms',
      'aria-label': 'Shop furniture by room',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfh-directory__head' }, [eyebrowEl, titleEl]),
        createElement('div', { class: 'yfh-directory__layout' }, [listEl, previewWrap]),
      ]),
    ]
  );

  parent.appendChild(section);

  const cleanupFns = [];
  let activeIdx = 0;

  const selectRoom = (idx) => {
    if (idx === activeIdx) return;
    activeIdx = idx;
    const room = HOME_DEPARTMENTS[idx];
    if (!room) return;

    rows.forEach((row, rIdx) => {
      row.querySelector('.yfh-dir-row__link')?.classList.toggle('is-current', rIdx === idx);
    });

    previewNameEl.textContent = room.name;
    previewCountEl.textContent = room.count;

    withMotionGuard(
      () => {
        gsap.killTweensOf(previewImg);
        gsap.to(previewImg, {
          opacity: 0.25,
          duration: 0.16,
          ease: 'power2.in',
          onComplete: () => {
            previewImg.src = room.image;
            previewImg.removeAttribute('srcset');
            previewImg.alt = room.alt;
            gsap.to(previewImg, { opacity: 1, duration: 0.34, ease: 'power2.out' });
          },
        });
      },
      () => {
        previewImg.src = room.image;
        previewImg.removeAttribute('srcset');
        previewImg.alt = room.alt;
      }
    );
  };

  rows.forEach((row, idx) => {
    const link = row.querySelector('.yfh-dir-row__link');
    if (!link) return;
    cleanupFns.push(on(link, 'pointerenter', () => selectRoom(idx)));
    cleanupFns.push(on(link, 'focus', () => selectRoom(idx)));
  });

  withMotionGuard(
    () => {
      const lines = titleEl.querySelectorAll('.yfh-line');
      gsap.set(eyebrowEl, { opacity: 0, letterSpacing: '0.28em' });
      gsap.set(lines, { yPercent: 112 });
      gsap.set(rows, { autoAlpha: 0, y: 20 });
      gsap.set(previewFrame, { clipPath: 'inset(100% 0% 0% 0%)' });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            toggleActions: 'play none none reset',
            onEnter: () => previewFrame.classList.add('is-color'),
            onEnterBack: () => previewFrame.classList.add('is-color'),
            onLeaveBack: () => previewFrame.classList.remove('is-color'),
          },
        })
        .to(eyebrowEl, { opacity: 1, letterSpacing: '0.16em', duration: 0.7, ease: 'power3.out' }, 0)
        .to(lines, { yPercent: 0, duration: 0.85, stagger: 0.1, ease: 'power3.out' }, 0.08)
        .to(rows, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.06, ease: 'power3.out' }, 0.18)
        .to(previewFrame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power3.out' }, 0.22);
    },
    () => {
      previewFrame.classList.add('is-color');
    }
  );

  return () => {
    cleanupFns.forEach((fn) => fn());
  };
}
