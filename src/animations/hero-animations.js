/**
 * Yankee Furniture — Cinematic Hero ScrollTrigger & Video Scrubbing Choreography
 *
 * Techniques used (strictly from ANIMATIONS.md):
 *   - 45. Scroll-Controlled Video (GSAP ScrollTrigger + Lenis)
 *   - 1. Clip-Path Image Reveal & 9. Image Mask Expansion & 10. Grayscale-to-Color Reveal
 *   - 1. Split Text Reveal, 2. Masked Text Reveal, 4. Line-by-Line Reveal, 5. Letter Spacing Animation
 *   - Magnetic Cursor on Scene 05 CTAs (via custom-cursor.js)
 */

import { HERO_MEDIA, HERO_SCENES } from '@data/hero-scenes.js';
import { initGSAP, registerAnimationContext, gsap, ScrollTrigger } from './gsap-config.js';
import { withMotionGuard } from './animation-utils.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { resolvePublicAsset } from '@utils/path-resolver.js';

const MIN_SEEK_DELTA = 0.004; // Crisp sub-quarter-frame threshold for responsive scrubbing
const END_FRAME_EPSILON = 0.04; // Avoids exact EOF seek black-out in some browsers

/**
 * Configures in-memory Blob preloading and seeked-gated damped scrubbing
 * for the HTML5 video element without spawning extra rAF loops.
 * @param {HTMLVideoElement} videoEl
 * @returns {{ setProgress: (p: number) => void, destroy: () => void }}
 */
function createVideoScrubber(videoEl) {
  let duration = HERO_MEDIA.durationSeconds;
  let targetTime = 0;
  let smoothedTime = 0;
  let blobUrl = null;
  let isDestroyed = false;

  const abortController = new AbortController();

  const markVideoReady = () => {
    if (isDestroyed) return;
    if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
      duration = videoEl.duration;
    }
    videoEl.pause();
    videoEl.classList.add('is-ready');
  };

  const flushSeek = () => {
    if (isDestroyed || videoEl.readyState < 1 || videoEl.seeking) return;

    const maxTime = Math.max(0, duration - END_FRAME_EPSILON);
    const desired = Math.min(maxTime, Math.max(0, smoothedTime));

    if (Math.abs(desired - videoEl.currentTime) >= MIN_SEEK_DELTA) {
      videoEl.currentTime = desired;
    }
  };

  const onLoadedMetadata = () => {
    markVideoReady();
    flushSeek();
    ScrollTrigger.refresh();
  };

  const onCanPlay = () => {
    markVideoReady();
  };

  const onSeeked = () => {
    // Immediately catch up if scroll moved while the previous seek was decoding
    flushSeek();
  };

  videoEl.addEventListener('loadedmetadata', onLoadedMetadata);
  videoEl.addEventListener('canplay', onCanPlay);
  videoEl.addEventListener('seeked', onSeeked);

  if (videoEl.readyState >= 1) {
    markVideoReady();
  }

  // Preload the 6.4MB MP4 into RAM as a Blob URL so single-GOP seeking never stalls on HTTP range requests
  const sourceUrl = resolvePublicAsset(HERO_MEDIA.videoPath);
  fetch(sourceUrl, { signal: abortController.signal })
    .then((response) => {
      if (!response.ok) throw new Error(`Video preload failed: ${response.status}`);
      return response.blob();
    })
    .then((blob) => {
      if (isDestroyed) return;
      blobUrl = URL.createObjectURL(blob);
      const resumeTime = smoothedTime;
      videoEl.src = blobUrl;
      videoEl.load();

      const restorePosition = () => {
        markVideoReady();
        const maxTime = Math.max(0, duration - END_FRAME_EPSILON);
        videoEl.currentTime = Math.min(maxTime, Math.max(0, resumeTime));
      };

      videoEl.addEventListener('loadeddata', restorePosition, { once: true });
    })
    .catch((err) => {
      // Graceful fallback: direct <source> URL remains active if fetch is aborted or unavailable
      if (err?.name !== 'AbortError') {
        markVideoReady();
      }
    });

  // Single unified GSAP ticker callback (no competing rAF loop)
  const tick = () => {
    if (isDestroyed) return;
    const diff = targetTime - smoothedTime;
    if (Math.abs(diff) < 0.003) {
      if (smoothedTime !== targetTime) {
        smoothedTime = targetTime;
        flushSeek();
      }
      return;
    }

    smoothedTime += diff * 0.82;
    flushSeek();
  };

  gsap.ticker.add(tick);

  return {
    setProgress(progress) {
      const clamped = Math.min(1, Math.max(0, progress));
      const maxTime = Math.max(0, duration - END_FRAME_EPSILON);
      targetTime = clamped * maxTime;
    },
    destroy() {
      isDestroyed = true;
      abortController.abort();
      gsap.ticker.remove(tick);
      videoEl.removeEventListener('loadedmetadata', onLoadedMetadata);
      videoEl.removeEventListener('canplay', onCanPlay);
      videoEl.removeEventListener('seeked', onSeeked);
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
    },
  };
}

/**
 * Adds a single scene's entrance and exit choreography to the master ScrollTrigger timeline
 * using distinct animation techniques from ANIMATIONS.md.
 * @param {gsap.core.Timeline} tl
 * @param {HTMLElement} sceneEl
 * @param {typeof HERO_SCENES[number]} sceneConfig
 */
function addSceneToTimeline(tl, sceneEl, sceneConfig) {
  const { enterStart, enterEnd, exitStart, exitEnd } = sceneConfig.timeline;
  const enterDur = Math.max(0.01, enterEnd - enterStart);
  const exitDur = exitStart !== null && exitEnd !== null ? Math.max(0.01, exitEnd - exitStart) : 0;

  const eyebrow = sceneEl.querySelector('.yf-hero-scene__eyebrow');
  const lines = sceneEl.querySelectorAll('.yf-hero-line');
  const words = sceneEl.querySelectorAll('.yf-hero-word');
  const copyInner = sceneEl.querySelector('.yf-hero-copy-inner');
  const ctas = sceneEl.querySelectorAll('.yf-hero-cta');

  const mode = sceneConfig.typographyMode;

  if (mode === 'line-masked') {
    // Scene 01 rests settled at progress = 0 (inner children animated by load introTween);
    // masterTl scrubs only the container's masked exit so there is zero tween conflict.
    gsap.set(sceneEl, { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' });

    if (exitStart !== null) {
      tl.fromTo(
        sceneEl,
        { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' },
        {
          autoAlpha: 0,
          y: -36,
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: exitDur,
          ease: 'power2.in',
        },
        exitStart
      );
    }
    return;
  }

  if (mode === 'split-words') {
    // Scene 02: Split Text Reveal (staggered words) + Letter Spacing Animation
    gsap.set(sceneEl, { autoAlpha: 0 });
    gsap.set(words, { yPercent: 115, opacity: 0 });
    gsap.set(eyebrow, { opacity: 0, letterSpacing: '0.32em' });
    gsap.set(copyInner, { yPercent: 70, opacity: 0 });

    tl.set(sceneEl, { autoAlpha: 1 }, enterStart)
      .to(
        eyebrow,
        { opacity: 1, letterSpacing: '0.18em', duration: enterDur * 0.8, ease: 'power3.out' },
        enterStart
      )
      .to(
        words,
        { yPercent: 0, opacity: 1, stagger: 0.008, duration: enterDur * 0.9, ease: 'power3.out' },
        enterStart + enterDur * 0.1
      )
      .to(
        copyInner,
        { yPercent: 0, opacity: 1, duration: enterDur * 0.8, ease: 'power3.out' },
        enterStart + enterDur * 0.35
      );

    if (exitStart !== null) {
      tl.to(
        words,
        { yPercent: -110, opacity: 0, stagger: 0.006, duration: exitDur * 0.8, ease: 'power2.in' },
        exitStart
      )
        .to([copyInner, eyebrow], { opacity: 0, duration: exitDur * 0.65, ease: 'power2.in' }, exitStart)
        .set(sceneEl, { autoAlpha: 0 }, exitEnd);
    }
    return;
  }

  if (mode === 'letter-spacing') {
    // Scene 03: Quiet Letter Spacing Animation so the opening doorway stays in focus
    gsap.set(sceneEl, { autoAlpha: 0 });
    gsap.set(eyebrow, { opacity: 0, letterSpacing: '0.28em' });
    gsap.set(lines, { opacity: 0, letterSpacing: '0.07em', y: 10 });
    gsap.set(copyInner, { opacity: 0, y: 8 });

    tl.set(sceneEl, { autoAlpha: 1 }, enterStart)
      .to(
        eyebrow,
        { opacity: 1, letterSpacing: '0.18em', duration: enterDur * 0.85, ease: 'power2.out' },
        enterStart
      )
      .to(
        lines,
        {
          opacity: 1,
          letterSpacing: '-0.02em',
          y: 0,
          stagger: 0.01,
          duration: enterDur,
          ease: 'power2.out',
        },
        enterStart + enterDur * 0.1
      )
      .to(
        copyInner,
        { opacity: 1, y: 0, duration: enterDur * 0.8, ease: 'power2.out' },
        enterStart + enterDur * 0.3
      );

    if (exitStart !== null) {
      tl.to(
        lines,
        { opacity: 0, letterSpacing: '0.04em', duration: exitDur * 0.8, ease: 'power2.in' },
        exitStart
      )
        .to([eyebrow, copyInner], { opacity: 0, duration: exitDur * 0.7, ease: 'power2.in' }, exitStart)
        .set(sceneEl, { autoAlpha: 0 }, exitEnd);
    }
    return;
  }

  if (mode === 'masked-editorial') {
    // Scene 04: Masked Text Reveal + Line-by-Line Reveal for the Interior Reveal
    gsap.set(sceneEl, { autoAlpha: 0 });
    gsap.set(eyebrow, { opacity: 0, letterSpacing: '0.3em' });
    gsap.set(lines, { yPercent: 115, opacity: 0 });
    gsap.set(copyInner, { yPercent: 100, opacity: 0 });

    tl.set(sceneEl, { autoAlpha: 1 }, enterStart)
      .to(
        eyebrow,
        { opacity: 1, letterSpacing: '0.18em', duration: enterDur * 0.75, ease: 'power3.out' },
        enterStart
      )
      .to(
        lines,
        { yPercent: 0, opacity: 1, stagger: 0.014, duration: enterDur * 0.9, ease: 'power3.out' },
        enterStart + enterDur * 0.08
      )
      .to(
        copyInner,
        { yPercent: 0, opacity: 1, duration: enterDur * 0.85, ease: 'power3.out' },
        enterStart + enterDur * 0.35
      );

    if (exitStart !== null) {
      tl.to(
        lines,
        { yPercent: -110, opacity: 0, stagger: 0.01, duration: exitDur * 0.85, ease: 'power2.in' },
        exitStart
      )
        .to(
          [eyebrow, copyInner],
          { opacity: 0, yPercent: -80, duration: exitDur * 0.7, ease: 'power2.in' },
          exitStart
        )
        .set(sceneEl, { autoAlpha: 0 }, exitEnd);
    }
    return;
  }

  // Scene 05 ('split-gradual'): Gradual Split Text Reveal + Line-by-Line Copy + CTA Entrance
  gsap.set(sceneEl, { autoAlpha: 0 });
  gsap.set(eyebrow, { opacity: 0, letterSpacing: '0.28em' });
  gsap.set(words, { yPercent: 110, opacity: 0 });
  gsap.set(copyInner, { yPercent: 100, opacity: 0 });
  gsap.set(ctas, { y: 20, opacity: 0 });

  tl.set(sceneEl, { autoAlpha: 1 }, enterStart)
    .to(
      eyebrow,
      { opacity: 1, letterSpacing: '0.18em', duration: enterDur * 0.65, ease: 'power3.out' },
      enterStart
    )
    .to(
      words,
      { yPercent: 0, opacity: 1, stagger: 0.008, duration: enterDur * 0.75, ease: 'power3.out' },
      enterStart + enterDur * 0.08
    )
    .to(
      copyInner,
      { yPercent: 0, opacity: 1, duration: enterDur * 0.65, ease: 'power3.out' },
      enterStart + enterDur * 0.35
    )
    .to(
      ctas,
      { y: 0, opacity: 1, stagger: 0.014, duration: enterDur * 0.55, ease: 'power3.out' },
      enterStart + enterDur * 0.55
    );
}

/**
 * Updates HUD chapter indicator, active class, accessibility attributes, and segment fills.
 * @param {HTMLElement} heroEl
 * @param {HTMLElement[]} sceneEls
 * @param {number} progress
 */
function syncHeroHud(heroEl, sceneEls, progress) {
  const chapterIndexEl = heroEl.querySelector('.yf-hero__chapter-index');
  const chapterLabelEl = heroEl.querySelector('.yf-hero__chapter-label');
  const segmentFills = heroEl.querySelectorAll('.yf-hero__progress-fill');

  let activeIdx = 0;
  for (let i = 0; i < HERO_SCENES.length; i += 1) {
    const { enterStart, exitEnd } = HERO_SCENES[i].timeline;
    const upper = exitEnd ?? 1.01;
    if (progress >= enterStart - 0.01 && progress <= upper) {
      activeIdx = i;
      break;
    }
    if (progress > upper && i < HERO_SCENES.length - 1) {
      activeIdx = i + 1;
    }
  }

  const activeScene = HERO_SCENES[activeIdx];
  if (chapterIndexEl && activeScene) {
    chapterIndexEl.textContent = activeScene.chapter;
  }
  if (chapterLabelEl && activeScene) {
    chapterLabelEl.textContent = activeScene.label;
  }

  sceneEls.forEach((el, idx) => {
    const isActive = idx === activeIdx;
    el.classList.toggle('is-active', isActive);
    el.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    el.querySelectorAll('a, button').forEach((interactive) => {
      interactive.tabIndex = isActive ? 0 : -1;
    });
  });

  segmentFills.forEach((fillEl, idx) => {
    const scene = HERO_SCENES[idx];
    const start = scene.timeline.enterStart;
    const end = idx < HERO_SCENES.length - 1 ? HERO_SCENES[idx + 1].timeline.enterStart : 1.0;
    const segProgress = Math.min(1, Math.max(0, (progress - start) / Math.max(0.01, end - start)));
    fillEl.style.transform = `scaleX(${segProgress})`;
  });
}

/**
 * Initializes the scroll-driven hero experience with full GSAP context & Lenis compatibility.
 * @param {HTMLElement | null} heroEl
 * @returns {() => void} Cleanup callback
 */
export function initHeroAnimations(heroEl) {
  if (!heroEl) return () => {};

  initGSAP();

  const pinEl = heroEl.querySelector('.yf-hero__pin');
  const stageEl = heroEl.querySelector('.yf-hero__stage');
  const hairlineEl = heroEl.querySelector('.yf-hero__hairline');
  const videoEl = heroEl.querySelector('.yf-hero__video');
  const sceneEls = Array.from(heroEl.querySelectorAll('.yf-hero-scene'));

  let scrubber = null;
  let cleanupMagnetic = () => {};
  let ctx = null;

  withMotionGuard(
    () => {
      scrubber = createVideoScrubber(videoEl);
      cleanupMagnetic = initMagneticTargets(heroEl);

      ctx = registerAnimationContext(() => {
        // Opening Grayscale-to-Color Reveal on pin + Scene 01 entrance (separate target props from masterTl)
        const scene01 = sceneEls[0];
        const introTween = gsap.timeline({ defaults: { ease: 'power3.out' } });

        introTween
          .fromTo(
            pinEl,
            { filter: 'saturate(0.45) contrast(1.04)' },
            { filter: 'saturate(1) contrast(1)', duration: 0.95, ease: 'power3.out' },
            0
          )
          .from(
            scene01?.querySelector('.yf-hero-scene__eyebrow'),
            { opacity: 0, letterSpacing: '0.32em', duration: 0.7 },
            0.12
          )
          .from(
            scene01?.querySelectorAll('.yf-hero-line'),
            { yPercent: 110, opacity: 0, stagger: 0.08, duration: 0.8 },
            0.18
          )
          .from(
            scene01?.querySelector('.yf-hero-copy-inner'),
            { yPercent: 100, opacity: 0, duration: 0.7 },
            0.35
          );

        const mm = gsap.matchMedia();

        const buildScrollTimeline = (scrollDistance) => {
          const masterTl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: heroEl,
              pin: pinEl,
              start: 'top top',
              end: `+=${scrollDistance}`,
              scrub: 0.55,
              pinSpacing: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (self.progress > 0.005 && introTween.isActive()) {
                  introTween.progress(1);
                }
                scrubber?.setProgress(self.progress);
                syncHeroHud(heroEl, sceneEls, self.progress);
              },
            },
          });

          // Ensure normalized 0 -> 1 timeline duration so scene time windows map 1:1 to ScrollTrigger progress
          masterTl.to({}, { duration: 1 }, 0);

          // Image Mask Expansion + Grayscale-to-Color Reveal (ANIMATIONS.md §3.9 & §3.10)
          masterTl.fromTo(
            stageEl,
            { clipPath: 'inset(2.2% 2.2% 2.2% 2.2%)', filter: 'saturate(0.72) contrast(1.02)' },
            { clipPath: 'inset(0% 0% 0% 0%)', filter: 'saturate(1.06) contrast(1)', duration: 0.22, ease: 'power2.out' },
            0
          );
          if (hairlineEl) {
            masterTl.fromTo(
              hairlineEl,
              { opacity: 1 },
              { opacity: 0, duration: 0.16, ease: 'power2.out' },
              0.02
            );
          }

          sceneEls.forEach((sceneEl, index) => {
            addSceneToTimeline(masterTl, sceneEl, HERO_SCENES[index]);
          });

          syncHeroHud(heroEl, sceneEls, 0);
        };

        mm.add('(min-width: 768px)', () => {
          buildScrollTimeline(HERO_MEDIA.scrollDistanceDesktop);
        });

        mm.add('(max-width: 767px)', () => {
          buildScrollTimeline(HERO_MEDIA.scrollDistanceMobile);
        });
      }, heroEl);
    },
    () => {
      // Reduced-motion fallback: static mansion poster/frame, all scenes readable, CTAs immediately interactive
      sceneEls.forEach((el) => {
        el.setAttribute('aria-hidden', 'false');
        el.classList.add('is-active');
        el.querySelectorAll('a, button').forEach((interactive) => {
          interactive.tabIndex = 0;
        });
      });
    }
  );

  return () => {
    cleanupMagnetic();
    scrubber?.destroy();
    scrubber = null;
    ctx?.revert();
    ctx = null;
  };
}
