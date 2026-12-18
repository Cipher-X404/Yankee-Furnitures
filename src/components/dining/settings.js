/**
 * Yankee Furniture — Dining S3: The Settings (04-dining.md)
 * A dining room is never one piece — it's a setting. Three complete settings:
 * Everyday / Ceremony / Feast. Sequential holds (processional pacing),
 * clip-path reveals, grayscale→color, gentle parallax on desktop.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { piecesByRoom } from '@data/pieces.js';

/**
 * Mounts the three setting panels.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initSettings(parent) {
  const settings = piecesByRoom('dining').filter((piece) => piece.isSetting);

  const panels = settings.map((setting) => {
    const media = createElement('div', { class: 'yf-settings__media' }, [
      createElement('img', {
        src: setting.image,
        srcset: unsplashSrcset(setting.image),
        sizes: '100vw',
        alt: setting.imageAlt,
        class: 'yf-settings__img',
        loading: 'lazy',
        decoding: 'async',
      }),
    ]);

    return createElement('article', { class: 'yf-settings__panel' }, [
      media,
      createElement('div', { class: 'yf-settings__text' }, [
        createElement('p', { class: 'yf-eyebrow' }, [`SETTING · ${setting.name.toUpperCase()}`]),
        createElement('h3', { class: 'yf-settings__name' }, [setting.name]),
        createElement('p', { class: 'yf-settings__pieces yf-eyebrow' }, [setting.pieces]),
        createElement('p', { class: 'yf-settings__story' }, [setting.story]),
        createElement(
          'a',
          {
            href: resolveRoute(
              buildEnquiryHref({ intent: 'piece', about: setting.name, from: 'dining' })
            ),
            class: 'yf-settings__link',
          },
          ['Enquire →']
        ),
      ]),
    ]);
  });

  const section = createElement(
    'section',
    { class: 'yf-room yf-settings', 'aria-label': 'The settings' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE SETTINGS · THREE WAYS TO SET A TABLE']),
        createElement('h2', { class: 'yf-ensemble__title' }, ['A table is a setting, not a product.']),
        createElement('div', { class: 'yf-settings__list', style: 'margin-top: clamp(2rem, 4vw, 3.25rem)' }, panels),
      ]),
    ]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      const mm = gsap.matchMedia();

      panels.forEach((panel) => {
        const media = panel.querySelector('.yf-settings__media');
        const text = panel.querySelector('.yf-settings__text');

        gsap.set(media, { clipPath: 'inset(0 0 100% 0)' });
        gsap.set(text, { autoAlpha: 0, y: 24 });

        gsap
          .timeline({
            scrollTrigger: { trigger: panel, start: 'top 74%', once: true },
          })
          .to(media, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out' })
          .add(() => media.classList.add('is-alive'), 0.35)
          .to(text, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.55');
      });

      // Gentle image parallax while panels cross the viewport (desktop only)
      mm.add('(min-width: 64rem)', () => {
        const tweens = panels.map((panel) => {
          const img = panel.querySelector('.yf-settings__img');
          return gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
        return () => tweens.forEach((t) => {
          t.scrollTrigger?.kill();
          t.kill();
        });
      });
    },
    () => {
      panels.forEach((panel) => {
        panel.querySelector('.yf-settings__media')?.classList.add('is-alive');
      });
    }
  );

  return () => {};
}
