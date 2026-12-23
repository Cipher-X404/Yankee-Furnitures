/**
 * Yankee Furniture — Completed Projects S1: Widescreen Cinema Opening
 * Full-bleed twilight architectural motion film with low-left editorial title,
 * minimal playback toggle, and low-right chapter index anchored directly to
 * the Screening Room and each Residency Monograph.
 */

import { createElement, on } from '@utils/dom.js';
import { PROJECTS } from '@data/projects.js';
import { gsap } from '@animations/gsap-config.js';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { splitWordsToMasks } from '@utils/text.js';
import { prefersReducedMotion } from '@utils/device.js';

gsap.registerPlugin(ScrollToPlugin);

const HERO_VIDEO =
  'https://videos.pexels.com/video-files/7578546/7578546-hd_1920_1080_30fps.mp4';
const HERO_POSTER =
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85';

/**
 * Mounts Section 1 (Widescreen Cinema Opening).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountMonographHero(parent) {
  const offs = [];
  const reduced = prefersReducedMotion();

  const videoEl = createElement('video', {
    class: 'yfr-hero__video',
    src: HERO_VIDEO,
    poster: HERO_POSTER,
    muted: 'true',
    loop: 'true',
    playsinline: 'true',
    preload: 'metadata',
    'aria-hidden': 'true',
  });
  videoEl.muted = true;
  if (!reduced) {
    videoEl.setAttribute('autoplay', 'true');
  }

  const toggleIcon = createElement('i', {
    class: reduced ? 'ri-play-fill' : 'ri-pause-fill',
    'aria-hidden': 'true',
  });
  const toggleLabel = createElement('span', {}, [reduced ? 'Play reel' : 'Pause reel']);
  const toggleBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfr-hero__ctrl',
      'aria-pressed': String(!reduced),
      'aria-label': reduced ? 'Play background walkthrough video' : 'Pause background walkthrough video',
    },
    [toggleIcon, toggleLabel]
  );

  const watchBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfr-btn yfr-btn--copper',
      'data-scroll-target': '#screening-room',
    },
    [
      createElement('i', { class: 'ri-play-mini-fill', 'aria-hidden': 'true' }),
      'Enter screening room',
    ]
  );

  const headlineEl = createElement('h1', { class: 'yfr-hero__title' }, [
    'Rooms built to be lived in.',
  ]);

  const chapterItems = PROJECTS.map((proj) =>
    createElement('li', { class: 'yfr-hero__chapter-item' }, [
      createElement(
        'button',
        {
          type: 'button',
          class: 'yfr-hero__chapter-btn',
          'data-scroll-target': `#${proj.id}`,
        },
        [
          createElement('span', { class: 'yfr-hero__chapter-num' }, [proj.index]),
          createElement('span', { class: 'yfr-hero__chapter-name' }, [proj.short.replace(/^The /, '')]),
          createElement('span', { class: 'yfr-hero__chapter-year' }, [proj.year]),
        ]
      ),
    ])
  );

  const chaptersNav = createElement(
    'nav',
    { class: 'yfr-hero__chapters', 'aria-label': 'Jump to completed residency' },
    [
      createElement('p', { class: 'yfr-hero__chapters-label' }, ['Completed Residencies · Owerri']),
      createElement('ol', { class: 'yfr-hero__chapters-list', role: 'list' }, chapterItems),
    ]
  );

  const section = createElement(
    'section',
    { class: 'yfr-hero', 'aria-label': 'Completed projects cinema overview' },
    [
      videoEl,
      createElement('div', { class: 'yfr-hero__scrim', 'aria-hidden': 'true' }),
      createElement('div', { class: 'yfr-hero__inner container-shell' }, [
        createElement('div', { class: 'yfr-hero__copy' }, [
          createElement('p', { class: 'yfr-kicker' }, ['Gallery · Film & Monograph Archive']),
          headlineEl,
          createElement('p', { class: 'yfr-hero__sub' }, [
            'Private residences drawn, fabricated, and installed in Owerri — documented on film and in full room notes.',
          ]),
          createElement('div', { class: 'yfr-hero__actions' }, [watchBtn, toggleBtn]),
        ]),
        chaptersNav,
      ]),
    ]
  );

  parent.appendChild(section);

  if (!reduced) {
    videoEl.play().catch(() => {
      toggleIcon.className = 'ri-play-fill';
      toggleLabel.textContent = 'Play reel';
      toggleBtn.setAttribute('aria-pressed', 'false');
    });
  }

  offs.push(
    on(toggleBtn, 'click', () => {
      if (videoEl.paused) {
        videoEl.play().catch(() => {});
        toggleIcon.className = 'ri-pause-fill';
        toggleLabel.textContent = 'Pause reel';
        toggleBtn.setAttribute('aria-pressed', 'true');
        toggleBtn.setAttribute('aria-label', 'Pause background walkthrough video');
      } else {
        videoEl.pause();
        toggleIcon.className = 'ri-play-fill';
        toggleLabel.textContent = 'Play reel';
        toggleBtn.setAttribute('aria-pressed', 'false');
        toggleBtn.setAttribute('aria-label', 'Play background walkthrough video');
      }
    })
  );

  section.querySelectorAll('[data-scroll-target]').forEach((btn) => {
    offs.push(
      on(btn, 'click', () => {
        const target = btn.getAttribute('data-scroll-target');
        if (!target) return;
        if (prefersReducedMotion()) {
          document.querySelector(target)?.scrollIntoView();
          return;
        }
        gsap.to(window, {
          duration: 1.05,
          ease: 'power3.inOut',
          scrollTo: { y: target, offsetY: 72 },
        });
      })
    );
  });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const words = splitWordsToMasks(headlineEl);
    gsap.set(words, { yPercent: 112 });
    gsap.set([section.querySelector('.yfr-hero__sub'), section.querySelector('.yfr-hero__actions'), chaptersNav], {
      autoAlpha: 0,
      y: 18,
    });

    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .to(words, { yPercent: 0, duration: 1, stagger: 0.065 }, 0.12)
      .to(section.querySelector('.yfr-hero__sub'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.36)
      .to(section.querySelector('.yfr-hero__actions'), { autoAlpha: 1, y: 0, duration: 0.65 }, 0.46)
      .to(chaptersNav, { autoAlpha: 1, y: 0, duration: 0.75 }, 0.42);

    gsap.to(videoEl, {
      yPercent: 10,
      scale: 1.06,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });
  });

  return () => {
    videoEl.pause();
    offs.forEach((fn) => fn());
    mm.revert();
  };
}
