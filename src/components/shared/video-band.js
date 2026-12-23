/**
 * Yankee Furniture — Standalone Architectural Video Feature Band
 * Self-contained section for pages that benefit from real motion footage.
 * Uses external HD MP4 streams, auto-plays muted only while visible in viewport
 * via IntersectionObserver, respects prefers-reduced-motion, and opens into
 * the shared fullscreen cinema modal.
 */

import { createElement, on } from '@utils/dom.js';
import { getCinemaModal } from '@components/shared/cinema-modal.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { prefersReducedMotion } from '@utils/device.js';
import { gsap } from '@animations/gsap-config.js';

/**
 * Mounts a standalone video feature section.
 * @param {HTMLElement} parent
 * @param {{
 *   eyebrow: string,
 *   title: string,
 *   copy: string,
 *   src: string,
 *   poster: string,
 *   duration?: string,
 *   meta?: string,
 *   variant?: 'cinema' | 'split',
 *   theme?: 'dark' | 'light',
 *   ctaLabel?: string,
 *   ctaHref?: string,
 *   reverse?: boolean,
 *   id?: string,
 * }} config
 * @returns {() => void}
 */
export function mountVideoBand(parent, config) {
  const offs = [];
  const modal = getCinemaModal();
  const reduced = prefersReducedMotion();
  const variant = config.variant || 'cinema';
  const theme = config.theme || 'dark';

  const videoEl = createElement('video', {
    class: 'yfv-band__video',
    src: config.src,
    poster: config.poster,
    muted: 'true',
    loop: 'true',
    playsinline: 'true',
    preload: 'metadata',
    'aria-label': config.title,
  });
  videoEl.muted = true;

  const playIcon = createElement('i', { class: 'ri-play-fill', 'aria-hidden': 'true' });
  const playBtn = createElement(
    'button',
    { type: 'button', class: 'yfv-band__ctrl', 'aria-label': 'Play or pause video' },
    [playIcon]
  );

  const muteIcon = createElement('i', { class: 'ri-volume-mute-line', 'aria-hidden': 'true' });
  const muteBtn = createElement(
    'button',
    { type: 'button', class: 'yfv-band__ctrl', 'aria-label': 'Mute or unmute video' },
    [muteIcon]
  );

  const fullBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfv-band__expand',
      'aria-label': `Watch ${config.title} fullscreen`,
    },
    [
      createElement('i', { class: 'ri-fullscreen-line', 'aria-hidden': 'true' }),
      createElement('span', {}, [config.duration ? `Fullscreen · ${config.duration}` : 'Fullscreen']),
    ]
  );

  const mediaStage = createElement('div', { class: 'yfv-band__stage' }, [
    videoEl,
    createElement('div', { class: 'yfv-band__controls' }, [
      playBtn,
      muteBtn,
      config.meta ? createElement('span', { class: 'yfv-band__tag' }, [config.meta]) : null,
      fullBtn,
    ].filter(Boolean)),
  ]);

  const actions = [];
  const watchBtn = createElement(
    'button',
    { type: 'button', class: 'yfv-band__cta yfv-band__cta--primary' },
    [
      createElement('i', { class: 'ri-play-mini-fill', 'aria-hidden': 'true' }),
      'Watch film',
    ]
  );
  actions.push(watchBtn);

  if (config.ctaLabel && config.ctaHref) {
    actions.push(
      createElement(
        'a',
        { href: resolveRoute(config.ctaHref), class: 'yfv-band__cta yfv-band__cta--ghost' },
        [config.ctaLabel]
      )
    );
  }

  const copyBlock = createElement('div', { class: 'yfv-band__copy' }, [
    createElement('p', { class: 'yfv-band__eyebrow' }, [config.eyebrow]),
    createElement('h2', { class: 'yfv-band__title' }, [config.title]),
    createElement('p', { class: 'yfv-band__text' }, [config.copy]),
    createElement('div', { class: 'yfv-band__actions' }, actions),
  ]);

  const section = createElement(
    'section',
    {
      class: `yf-room${theme === 'light' ? ' yf-room--light' : ''} yfv-band yfv-band--${variant}${config.reverse ? ' yfv-band--reverse' : ''}`,
      id: config.id || undefined,
      'aria-label': config.title,
    },
    [
      createElement('div', { class: 'container-shell yfv-band__inner' }, [
        copyBlock,
        mediaStage,
      ]),
    ]
  );

  parent.appendChild(section);

  const syncPlayIcon = () => {
    playIcon.className = videoEl.paused ? 'ri-play-fill' : 'ri-pause-fill';
  };

  const togglePlay = () => {
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  };

  const openModal = () => {
    videoEl.pause();
    modal.open(
      {
        src: config.src,
        poster: config.poster,
        title: config.title,
        meta: config.meta || config.eyebrow,
        note: config.copy,
        startTime: videoEl.currentTime || 0,
      },
      fullBtn
    );
  };

  offs.push(
    on(playBtn, 'click', togglePlay),
    on(videoEl, 'click', togglePlay),
    on(videoEl, 'play', syncPlayIcon),
    on(videoEl, 'pause', syncPlayIcon),
    on(muteBtn, 'click', () => {
      videoEl.muted = !videoEl.muted;
      muteIcon.className = videoEl.muted ? 'ri-volume-mute-line' : 'ri-volume-up-line';
    }),
    on(fullBtn, 'click', openModal),
    on(watchBtn, 'click', openModal)
  );

  // Autoplay muted only while visible in viewport (skipped for reduced motion)
  let observer = null;
  if (!reduced && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            videoEl.play().catch(() => {});
          } else {
            videoEl.pause();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(section);
  }

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from(copyBlock, {
      autoAlpha: 0,
      y: 22,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 80%', once: true },
    });
    gsap.from(mediaStage, {
      autoAlpha: 0,
      y: 28,
      duration: 0.9,
      delay: 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 78%', once: true },
    });
  });

  return () => {
    observer?.disconnect();
    videoEl.pause();
    offs.forEach((fn) => fn());
    mm.revert();
    section.remove();
  };
}
