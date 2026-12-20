/**
 * Yankee Furniture — Home S7: Showroom Mask Expansion (Dark Closing Band)
 * Scrubbed Image Mask Expansion (§3.9) widens a poised architectural frame to full-bleed
 * with a clean, gradient-free solid obsidian plaque resting at the lower corner.
 * Animations (ANIMATIONS.md):
 *   - Image Mask Expansion (§3.9) scrubbed on ScrollTrigger
 *   - Letter Spacing Animation (§4.5) on eyebrow
 *   - Line-by-Line Reveal (§4.4) on headline
 *   - Magnetic Cursor (§1) on booking CTAs
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { HOME_SHOWROOM_STAGE } from '@data/home-store.js';

export function initShowroomStage(parent) {
  const imgEl = createElement('img', {
    src: HOME_SHOWROOM_STAGE.image,
    srcset: unsplashSrcset(HOME_SHOWROOM_STAGE.image),
    sizes: '100vw',
    alt: HOME_SHOWROOM_STAGE.alt,
    class: 'yfh-stage__img',
    loading: 'eager',
    decoding: 'async',
  });

  const frameEl = createElement('div', { class: 'yfh-stage__frame' }, [imgEl]);

  const eyebrowEl = createElement('p', { class: 'yfh-eyebrow' }, [HOME_SHOWROOM_STAGE.eyebrow]);
  const titleEl = createElement('h2', { class: 'yfh-stage__title' }, [
    createElement('span', { class: 'yfh-line-mask' }, [
      createElement('span', { class: 'yfh-line' }, [HOME_SHOWROOM_STAGE.title]),
    ]),
  ]);
  const copyEl = createElement('p', { class: 'yfh-stage__copy' }, [HOME_SHOWROOM_STAGE.copy]);

  const bookBtn = createElement(
    'a',
    {
      href: resolveRoute(buildEnquiryHref({ intent: 'visit', from: 'home-showroom' })),
      class: 'yfh-btn-solid-light',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.2',
    },
    [
      createElement('span', {}, ['Book a Private Viewing']),
      createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
    ]
  );

  const galleryBtn = createElement(
    'a',
    {
      href: resolveRoute('/gallery/showroom/'),
      class: 'yfh-btn-outline-light',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.2',
    },
    [
      createElement('span', {}, ['Showroom Gallery']),
      createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
    ]
  );

  const plaqueEl = createElement('div', { class: 'yfh-stage__plaque' }, [
    eyebrowEl,
    titleEl,
    copyEl,
    createElement('div', { class: 'yfh-stage__actions' }, [bookBtn, galleryBtn]),
  ]);

  const section = createElement(
    'section',
    {
      class: 'yfh-stage',
      id: 'showroom',
      'aria-label': 'Visit the Yankee Furniture showroom in Owerri',
    },
    [frameEl, plaqueEl]
  );

  parent.appendChild(section);

  let cleanupMagnetic = () => {};

  withMotionGuard(() => {
    const line = titleEl.querySelector('.yfh-line');

    gsap.set(imgEl, { scale: 1.09 });
    gsap.set(eyebrowEl, { opacity: 0, letterSpacing: '0.28em' });
    gsap.set(line, { yPercent: 112 });
    gsap.set([copyEl, bookBtn, galleryBtn], { autoAlpha: 0, y: 18 });

    // Scrubbed Image Mask Expansion (ANIMATIONS.md §3.9) — symmetrical expansion from both left & right sides
    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          end: 'top 18%',
          scrub: 0.6,
        },
      })
      .fromTo(
        frameEl,
        { clipPath: 'inset(6% 10% 6% 10%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' },
        0
      )
      .to(imgEl, { scale: 1, ease: 'none' }, 0);

    // Solid plaque editorial entrance (replays on scroll)
    gsap
      .timeline({
        scrollTrigger: {
          trigger: plaqueEl,
          start: 'top 92%',
          toggleActions: 'play none none reset',
        },
      })
      .to(eyebrowEl, { opacity: 1, letterSpacing: '0.16em', duration: 0.65, ease: 'power3.out' }, 0)
      .to(line, { yPercent: 0, duration: 0.8, ease: 'power3.out' }, 0.08)
      .to([copyEl, bookBtn, galleryBtn], { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out' }, 0.22);

    cleanupMagnetic = initMagneticTargets(section);
  });

  return () => {
    cleanupMagnetic();
  };
}
