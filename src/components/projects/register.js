/**
 * Yankee Furniture — Projects S2 (12-completed-projects.md)
 * The residency register: alternating treatments (featured/image-led vs
 * register/graphic), each with the client's voice first.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { PROJECTS } from '@data/projects.js';

/**
 * Mounts the project register entries.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initRegister(parent) {
  const entries = PROJECTS.map((project) => {
    const quoteEl = createElement('blockquote', { class: 'yf-proof__quote' }, [
      `“${project.quote}”`,
    ]);

    const thumbs = createElement(
      'div',
      { class: 'yf-register__thumbs' },
      project.thumbs.map((src, i) =>
        createElement('img', {
          src,
          srcset: unsplashSrcset(src),
          sizes: '(min-width: 64rem) 18vw, 30vw',
          alt: project.thumbAlts[i],
          class: 'yf-register__thumb',
          loading: 'lazy',
          decoding: 'async',
        })
      )
    );

    return createElement(
      'article',
      { class: `yf-register__entry yf-register__entry--${project.treatment}` },
      [
        createElement('div', { class: 'yf-register__media' }, [
          createElement('img', {
            src: project.image,
            srcset: unsplashSrcset(project.image),
            sizes: '100vw',
            alt: project.alt,
            class: 'yf-register__img',
            loading: 'lazy',
            decoding: 'async',
          }),
        ]),
        createElement('div', { class: 'yf-register__text' }, [
          createElement('p', { class: 'yf-eyebrow' }, [
            `${project.title} · ${project.location} · ${project.year}`,
          ]),
          quoteEl,
          createElement('p', { class: 'yf-register__summary' }, [project.summary]),
          thumbs,
          createElement(
            'a',
            {
              href: resolveRoute('/gallery/completed-projects/#essay'),
              class: 'yf-ensemble__link',
            },
            ['Read the essay →']
          ),
          createElement(
            'a',
            {
              href: resolveRoute(
                '/contact/?intent=room&from=completed-projects'
              ),
              class: 'yf-ensemble__link',
            },
            ['Enquire about your room →']
          ),
        ]),
      ]
    );
  });

  const section = createElement(
    'section',
    { class: 'yf-room yf-register', 'aria-label': 'The residency register' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE REGISTER · RESIDENCIES TO DATE']),
        createElement('div', { class: 'yf-register__list' }, entries),
      ]),
    ]
  );
  parent.appendChild(section);

  withMotionGuard(
    () => {
      entries.forEach((entry) => {
        const media = entry.querySelector('.yf-register__media');
        const text = entry.querySelector('.yf-register__text');
        const quote = entry.querySelector('.yf-proof__quote');
        const words = splitWordsToMasks(quote);
        gsap.set(media, { clipPath: 'inset(0 0 100% 0)' });
        gsap.set(text, { autoAlpha: 0, y: 22 });
        gsap.set(words, { yPercent: 110 });
        gsap
          .timeline({ scrollTrigger: { trigger: entry, start: 'top 72%', once: true } })
          .to(media, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out' })
          .to(text, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.55')
          .to(words, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.05 }, '-=0.6');
      });
    },
    () => {}
  );

  return () => {};
}
