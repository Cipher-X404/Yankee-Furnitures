/**
 * Yankee Furniture — Shared Editorial Rows
 * Alternating image/text rows used for: Living Room comfort (03 S4),
 * Dining courses (04 S4), Lighting fixtures (06 S4), Showroom arrival (11 S2).
 * Hover gestures are fine-pointer only; content is complete without them.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';

/**
 * Mounts a section of alternating editorial rows.
 * @param {HTMLElement} parent
 * @param {{
 *   eyebrow: string,
 *   rows: Array<{ label: string, title: string, meta?: string, copy: string, image: string, alt: string, note?: string, link?: Node }>,
 *   hover?: 'scale' | 'glow' | 'none',
 *   reveal?: 'clip' | 'emerge',
 *   label?: string,
 *   light?: boolean,
 * }} config
 * @returns {() => void} Cleanup callback
 */
export function mountEditorialRows(parent, config) {
  const hover = config.hover || 'scale';

  const rowEls = config.rows.map((row, index) => {
    const children = [
      createElement('div', { class: 'yf-row__media' }, [
        createElement('img', {
          src: row.image,
          srcset: unsplashSrcset(row.image),
          sizes: '100vw',
          alt: row.alt,
          class: 'yf-row__img',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]),
      createElement('div', { class: 'yf-row__text' }, [
        createElement('p', { class: 'yf-eyebrow' }, [row.label]),
        createElement('h3', { class: 'yf-row__title' }, [row.title]),
        row.meta ? createElement('p', { class: 'yf-row__meta' }, [row.meta]) : null,
        createElement('p', { class: 'yf-row__copy' }, [row.copy]),
        row.note ? createElement('p', { class: 'yf-row__note' }, [row.note]) : null,
        row.link || null,
      ]),
    ].filter(Boolean);

    return createElement(
      'article',
      {
        class: `yf-row${index % 2 === 1 ? ' yf-row--flip' : ''}`,
        'data-hover': hover,
      },
      children
    );
  });

  const section = createElement(
    'section',
    {
      class: `yf-room yf-rows${config.light ? ' yf-room--light' : ''}`,
      'aria-label': config.label || 'Details',
    },
    [createElement('div', { class: 'yf-rows__list container-shell' }, rowEls)]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      const mediaEls = rowEls.map((el) => el.querySelector('.yf-row__media'));
      const textEls = rowEls.map((el) => el.querySelector('.yf-row__text'));
      const emerge = config.reveal === 'emerge';

      rowEls.forEach((rowEl, index) => {
        if (emerge) {
          gsap.set(mediaEls[index], { autoAlpha: 0, filter: 'brightness(0.2)' });
          gsap.set(textEls[index], { autoAlpha: 0, y: 18 });
          gsap
            .timeline({
              scrollTrigger: { trigger: rowEl, start: 'top 76%', once: true },
            })
            .to(mediaEls[index], {
              autoAlpha: 1,
              filter: 'brightness(1)',
              duration: 1.2,
              ease: 'power2.out',
            })
            .to(
              textEls[index],
              { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' },
              '-=0.8'
            );
          return;
        }

        gsap.set(mediaEls[index], { clipPath: 'inset(0 0 100% 0)' });
        gsap.set(textEls[index], { autoAlpha: 0, y: 24 });

        gsap
          .timeline({
            scrollTrigger: { trigger: rowEl, start: 'top 76%', once: true },
          })
          .to(mediaEls[index], {
            clipPath: 'inset(0 0 0% 0)',
            duration: 1,
            ease: 'power3.out',
          })
          .to(
            textEls[index],
            { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' },
            '-=0.6'
          );
      });
    },
    () => {}
  );

  // Hover gestures are pure CSS (fine-pointer media queries) — nothing to bind.
  return () => {};
}
