/**
 * Yankee Furniture — Cinematic Scroll-Driven Mansion Hero Component
 * Renders the 16:9 mansion walkthrough stage, 5 synchronized editorial scenes,
 * and minimal architectural chapter HUD from src/data/hero-scenes.js.
 */

import { HERO_MEDIA, HERO_SCENES } from '@data/hero-scenes.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { createElement } from '@utils/dom.js';
import { resolvePublicAsset, resolveRoute } from '@utils/path-resolver.js';

/**
 * Splits a headline line into masked word spans for Split Text Reveal animations.
 * @param {string} line
 * @param {boolean} splitWords
 * @returns {HTMLElement}
 */
function buildHeadlineLine(line, splitWords) {
  const innerChildren = splitWords
    ? line.split(/\s+/).flatMap((word, idx, arr) => {
        const wordSpan = createElement('span', { class: 'yf-hero-word-mask' }, [
          createElement('span', { class: 'yf-hero-word' }, [word]),
        ]);
        return idx < arr.length - 1 ? [wordSpan, document.createTextNode(' ')] : [wordSpan];
      })
    : [line];

  const lineInner = createElement('span', { class: 'yf-hero-line' }, innerChildren);
  return createElement('span', { class: 'yf-hero-line-mask' }, [lineInner]);
}

/**
 * Builds a single editorial scene panel.
 * @param {typeof HERO_SCENES[number]} scene
 * @param {number} index
 * @returns {HTMLElement}
 */
function createSceneElement(scene, index) {
  const usesSplitWords =
    scene.typographyMode === 'split-words' || scene.typographyMode === 'split-gradual';

  const eyebrowEl = createElement('p', { class: 'yf-hero-scene__eyebrow' }, [scene.eyebrow]);

  const headingTag = index === 0 ? 'h1' : 'h2';
  const headlineLines = scene.headlineLines.map((line) => buildHeadlineLine(line, usesSplitWords));
  const spacedLines = headlineLines.flatMap((lineEl, i) =>
    i < headlineLines.length - 1 ? [lineEl, ' '] : [lineEl]
  );
  const headingEl = createElement(
    headingTag,
    {
      class: 'yf-hero-scene__headline',
    },
    spacedLines
  );

  const copyInner = createElement('span', { class: 'yf-hero-copy-inner' }, [scene.supportingText]);
  const copyEl = createElement('p', { class: 'yf-hero-scene__copy' }, [copyInner]);

  const children = [eyebrowEl, headingEl, copyEl];

  if (scene.ctas && scene.ctas.length > 0) {
    const ctaLinks = scene.ctas.map((cta) => {
      const iconClass =
        cta.variant === 'primary' ? SITE_CONFIG.icons.arrowUpRight : SITE_CONFIG.icons.arrowRight;
      const iconEl = createElement('i', { class: iconClass, 'aria-hidden': 'true' });
      const labelEl = createElement('span', { class: 'yf-hero-cta__label' }, [cta.label]);
      const iconWrap = createElement('span', { class: 'yf-hero-cta__icon' }, [iconEl]);

      return createElement(
        'a',
        {
          href: resolveRoute(cta.route),
          class: `yf-hero-cta yf-hero-cta--${cta.variant}`,
          'data-cursor-magnetic': 'true',
          'data-magnetic-strength': '0.22',
        },
        [labelEl, iconWrap]
      );
    });

    const actionsEl = createElement('div', { class: 'yf-hero-scene__actions' }, ctaLinks);
    children.push(actionsEl);
  }

  return createElement(
    'article',
    {
      class: index === 0 ? 'yf-hero-scene is-active' : 'yf-hero-scene',
      'data-scene-id': scene.id,
      'data-scene-index': String(index),
      'data-layout': scene.layout,
      'data-typography-mode': scene.typographyMode,
      'aria-hidden': index === 0 ? 'false' : 'true',
    },
    children
  );
}

/**
 * Mounts the cinematic hero section inside the target container (default: #main-content).
 * @param {HTMLElement | null} container
 * @returns {HTMLElement | null}
 */
export function mountMansionHero(container) {
  if (!container) return null;

  const posterUrl = resolvePublicAsset(HERO_MEDIA.posterPath);

  const posterImg = createElement('img', {
    src: posterUrl,
    width: 1280,
    height: 720,
    alt: 'Twilight exterior of a contemporary luxury residence styled by Yankee Furniture',
    class: 'yf-hero__poster',
    loading: 'eager',
    decoding: 'async',
  });

  // Video source is attached once by createVideoScrubber() to avoid a duplicate download & mid-scroll reload
  const videoEl = createElement(
    'video',
    {
      class: 'yf-hero__video',
      poster: posterUrl,
      muted: true,
      playsinline: true,
      preload: 'none',
      disablepictureinpicture: true,
      'aria-hidden': 'true',
      tabindex: '-1',
    },
    []
  );
  // Ensure muted property is explicitly set for strict browser policies
  videoEl.muted = true;
  videoEl.playsInline = true;

  const scrimEl = createElement('div', { class: 'yf-hero__scrim', 'aria-hidden': 'true' });

  const mediaStage = createElement('div', { class: 'yf-hero__stage' }, [
    posterImg,
    videoEl,
    scrimEl,
  ]);

  const sceneEls = HERO_SCENES.map((scene, idx) => createSceneElement(scene, idx));
  const scenesWrap = createElement('div', { class: 'yf-hero__scenes' }, sceneEls);

  // Subtle 5-chapter architectural progress indicator
  const chapterDigits = createElement('span', { class: 'yf-hero__chapter-index' }, ['01']);
  const chapterTotal = createElement('span', { class: 'yf-hero__chapter-total' }, [
    `/ 0${HERO_SCENES.length}`,
  ]);
  const chapterTitle = createElement('span', { class: 'yf-hero__chapter-label' }, [
    HERO_SCENES[0].label,
  ]);

  const progressBars = HERO_SCENES.map((_, idx) =>
    createElement('span', { class: 'yf-hero__progress-segment', 'data-segment-index': String(idx) }, [
      createElement('span', { class: 'yf-hero__progress-fill' }),
    ])
  );

  const chapterHud = createElement('div', { class: 'yf-hero__chapter-hud', 'aria-hidden': 'true' }, [
    createElement('div', { class: 'yf-hero__chapter-meta' }, [
      chapterDigits,
      chapterTotal,
      chapterTitle,
    ]),
    createElement('div', { class: 'yf-hero__progress-track' }, progressBars),
  ]);

  const hudBar = createElement('div', { class: 'yf-hero__hud' }, [chapterHud]);

  const pinFrame = createElement('div', { class: 'yf-hero__pin' }, [
    mediaStage,
    scenesWrap,
    hudBar,
  ]);

  const heroSection = createElement(
    'section',
    {
      class: 'yf-hero',
      'data-component': 'mansion-hero',
      'data-cursor-mode': 'spotlight',
      'aria-label': 'Architectural Walkthrough',
    },
    [pinFrame]
  );

  container.replaceChildren(heroSection);
  return heroSection;
}
