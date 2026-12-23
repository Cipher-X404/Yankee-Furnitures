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
import { roomImg, asset } from '@components/collection-worlds/shared.js';
import { mediaSize } from '@data/media-dims.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { HOME_DEPARTMENTS } from '@data/home-store.js';
import { roomPriceHint } from '@utils/price-hints.js';

export function initRoomDirectory(parent) {
  const eyebrowEl = createElement('p', { class: 'yfh-eyebrow' }, [
    '04 / Browse by Room & Discipline',
  ]);

  const titleEl = createElement('h2', { class: 'yfh-directory__title' }, [
    createElement('span', { class: 'yfh-line-mask' }, [
      createElement('span', { class: 'yfh-line' }, ['Every room, ']),
    ]),
    createElement('span', { class: 'yfh-line-mask' }, [
      createElement('span', { class: 'yfh-line' }, ['priced & composed.']),
    ]),
  ]);

  const initialRoom = HOME_DEPARTMENTS[0];
  const previewImg = roomImg(initialRoom.image, initialRoom.alt, 'yfh-directory__preview-img', {
    sizes: '(max-width: 1023px) 100vw, 38vw',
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
          createElement('div', { class: 'yfh-dir-row__count-wrap' }, [
            createElement('span', { class: 'yfh-dir-row__count' }, [room.count]),
            createElement('span', { class: 'yfh-dir-row__price' }, [roomPriceHint(room.id)]),
          ]),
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
      'aria-label': 'Browse all seven offerings by room and discipline',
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
    previewFrame.classList.toggle('is-art-preview', room.id === 'paintings');

    const applyRoomSrc = () => {
      const dims = mediaSize(room.image);
      const fullW = dims?.width || 1200;
      const fullH = dims?.height || 900;
      const thumbPath = room.image.startsWith('/images/art/')
        ? `/images/art/thumbs/${room.image.split('/').pop()}`
        : `/images/rooms/thumbs/${room.image.split('/').pop()}`;
      const thumbDims = mediaSize(thumbPath);
      previewImg.src = asset(room.image);
      previewImg.width = fullW;
      previewImg.height = fullH;
      previewImg.srcset = thumbDims ? `${asset(thumbPath)} ${thumbDims.width}w, ${asset(room.image)} ${fullW}w` : asset(room.image);
      previewImg.sizes = '(max-width: 1023px) 100vw, 38vw';
      previewImg.alt = room.alt;
    };

    withMotionGuard(
      () => {
        gsap.killTweensOf(previewImg);
        gsap.to(previewImg, {
          opacity: 0.25,
          duration: 0.16,
          ease: 'power2.in',
          onComplete: () => {
            applyRoomSrc();
            gsap.to(previewImg, { opacity: 1, duration: 0.34, ease: 'power2.out' });
          },
        });
      },
      () => {
        applyRoomSrc();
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
      previewFrame.classList.add('is-color');
      gsap.from(rows, {
        y: 16,
        duration: 0.5,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: section, start: 'top 92%', once: true },
      });
    },
    () => {
      previewFrame.classList.add('is-color');
    }
  );

  return () => {
    cleanupFns.forEach((fn) => fn());
  };
}
