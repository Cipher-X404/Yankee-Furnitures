/**
 * Yankee Furniture — Shared Story Beats (provenance narrative)
 * Four numbered beats told slowly with a copper hairline that draws down the
 * side as you scroll (the provenance line, literally). Sibling of Resn/Getty
 * history-as-scroll-story. Used on 03/04/06 (provenance) and 12 (essay beats).
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';

/**
 * Mounts a story-beats section.
 * @param {HTMLElement} parent
 * @param {{ eyebrow: string, beats: Array<{ title: string, line: string }>, label?: string }} config
 * @returns {() => void} Cleanup callback
 */
export function mountStoryBeats(parent, config) {
  const thread = createElement('span', {
    class: 'yf-beats__thread',
    'aria-hidden': 'true',
  });

  const items = config.beats.map((beat, index) =>
    createElement('li', { class: 'yf-beats__item' }, [
      createElement('span', { class: 'yf-beats__num' }, [String(index + 1).padStart(2, '0')]),
      createElement('div', { class: 'yf-beats__text' }, [
        createElement('h3', { class: 'yf-beats__title' }, [beat.title]),
        createElement('p', { class: 'yf-beats__line' }, [beat.line]),
      ]),
    ])
  );

  const section = createElement(
    'section',
    { class: 'yf-room yf-beats', 'aria-label': config.label || 'Provenance' },
    [
      createElement('div', { class: 'yf-beats__layout container-shell' }, [
        thread,
        createElement('div', {}, [
          createElement('p', { class: 'yf-eyebrow' }, [config.eyebrow]),
          createElement('ol', { class: 'yf-beats__list' }, items),
        ]),
      ]),
    ]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      gsap.set(items, { autoAlpha: 0, y: 24 });
      gsap.to(items, {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.2,
        scrollTrigger: { trigger: section, start: 'top 72%', once: true },
      });
      gsap.fromTo(
        thread,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            end: 'bottom 60%',
            scrub: true,
          },
        }
      );
    },
    () => {}
  );

  return () => {};
}
