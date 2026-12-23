/**
 * Yankee Furniture — Completed Projects S2 (Interior directions register)
 * Honest design schemes and styling studies. Every painting from The Salon is
 * rendered through framedArt at its natural ratio inside a moulding frame on a
 * plum wall mat — never cover-cropped, never grayscale, with labels below outside.
 */

import { createElement } from '@utils/dom.js';
import { gsap } from '@animations/gsap-config.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { PROJECTS } from '@data/projects.js';
import { ARTWORKS } from '@data/artworks.js';
import { localImg, framedArt } from '@components/collection-worlds/shared.js';

const ART_BY_IMAGE = new Map(ARTWORKS.map((art) => [art.image, art]));

function thumbNode(src, alt) {
  if (src.includes('/images/art/')) {
    const art = ART_BY_IMAGE.get(src);
    if (art) {
      return createElement('div', { class: 'yf-register__thumb-art' }, [
        framedArt({ ...art, imageAlt: alt || art.imageAlt, hasMat: art.hasMat }, { className: 'yf-register__thumb-frame' }),
      ]);
    }
  }
  return localImg(src, alt, 'yf-register__thumb', { loading: 'lazy' });
}

/**
 * Mounts the project register entries.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initRegister(parent) {
  const entries = PROJECTS.map((project) => {
    const isArtMain = project.image.includes('/images/art/');
    const mainArt = isArtMain ? ART_BY_IMAGE.get(project.image) : null;

    const mediaBox = isArtMain && mainArt
      ? createElement('div', { class: 'yf-register__media yf-register__media--art' }, [
          createElement('div', { class: 'yf-register__art-hang' }, [
            framedArt({ ...mainArt, imageAlt: project.alt }, { className: 'yf-register__art-frame' }),
          ]),
        ])
      : createElement('div', { class: 'yf-register__media' }, [
          localImg(project.image, project.alt, 'yf-register__img', { loading: 'lazy' }),
        ]);

    const thumbs = createElement(
      'div',
      { class: 'yf-register__thumbs' },
      project.thumbs.map((src, i) => thumbNode(src, project.thumbAlts[i]))
    );

    const entry = createElement(
      'article',
      { class: `yf-register__entry yf-register__entry--${project.treatment}` },
      [
        mediaBox,
        createElement('div', { class: 'yf-register__text' }, [
          createElement('p', { class: 'yf-eyebrow' }, [
            `${project.title} · ${project.location}`,
          ]),
          createElement('p', { class: 'yf-eyebrow yf-scheme__tag' }, [
            project.label || 'Concept setting · styling study',
          ]),
          createElement('p', { class: 'yf-proof__quote yf-scheme__principle' }, [project.quote]),
          createElement('p', { class: 'yf-register__summary' }, [project.summary]),
          thumbs,
          project.treatment === 'featured'
            ? createElement('a', { href: '#essay', class: 'yf-ensemble__link' }, [
                'Read the design direction',
              ])
            : null,
          createElement(
            'a',
            {
              href: resolveRoute('/contact/?intent=room&from=completed-projects'),
              class: 'yf-ensemble__link',
            },
            ['Enquire about your room']
          ),
        ]),
      ]
    );
    return entry;
  });

  const section = createElement(
    'section',
    { class: 'yf-room yf-register', 'aria-label': 'Interior design schemes and styling studies' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['The schemes · Three ways to compose a room']),
        createElement('div', { class: 'yf-register__list' }, entries),
      ]),
    ]
  );
  parent.appendChild(section);

  withMotionGuard(
    () => {
      entries.forEach((entry) => {
        gsap.from(entry, {
          y: 24,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: entry, start: 'top 92%', once: true },
        });
      });
    },
    () => {}
  );

  return () => {};
}
