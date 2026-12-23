/**
 * Yankee Furniture — Completed Projects S3: Residency Monograph Chapters
 * Replaces the legacy before/after split-sheet with full-width editorial
 * monograph spreads: monumental numeral, switchable architectural plates,
 * film screening launch button, ruled specification ledger, and provenance links.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { PROJECTS } from '@data/projects.js';
import { getCinemaModal } from '@components/shared/cinema-modal.js';
import { gsap } from '@animations/gsap-config.js';

function buildChapter(project, idx) {
  const offs = [];
  const modal = getCinemaModal();
  const isReversed = idx % 2 === 1;

  const plates = [
    { src: project.image, alt: project.alt, label: 'Primary room view' },
    ...(project.thumbs || []).map((url, tIdx) => ({
      src: url,
      alt: project.thumbAlts?.[tIdx] || `${project.short} detail ${tIdx + 1}`,
      label: project.thumbAlts?.[tIdx] || `Detail 0${tIdx + 1}`,
    })),
  ];

  const mainImg = createElement('img', {
    src: plates[0].src,
    srcset: unsplashSrcset(plates[0].src),
    sizes: '(max-width: 1023px) 92vw, 56vw',
    alt: plates[0].alt,
    class: 'yfr-chapter__img',
    loading: 'lazy',
    decoding: 'async',
  });

  const captionEl = createElement('span', { class: 'yfr-chapter__plate-label' }, [
    plates[0].label,
  ]);

  const watchFilmBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfr-chapter__film-btn',
      'aria-label': `Watch walkthrough film for ${project.short}`,
    },
    [
      createElement('i', { class: 'ri-play-fill', 'aria-hidden': 'true' }),
      createElement('span', {}, [`Play walkthrough · ${project.film?.duration || '01:00'}`]),
    ]
  );

  if (project.film?.src) {
    offs.push(
      on(watchFilmBtn, 'click', () => {
        modal.open(
          {
            src: project.film.src,
            poster: project.film.poster,
            title: project.film.title,
            meta: `Residency ${project.index} · ${project.location} · ${project.year}`,
            note: project.film.note,
            startTime: project.film.startTime || 0,
          },
          watchFilmBtn
        );
      })
    );
  }

  const thumbButtons = plates.map((plate, pIdx) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: `yfr-chapter__thumb${pIdx === 0 ? ' is-active' : ''}`,
        'aria-pressed': String(pIdx === 0),
        'aria-label': `View ${plate.label}`,
      },
      [
        createElement('img', {
          src: plate.src,
          srcset: unsplashSrcset(plate.src),
          sizes: '160px',
          alt: '',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]
    );

    offs.push(
      on(btn, 'click', () => {
        thumbButtons.forEach((b, bIdx) => {
          const active = bIdx === pIdx;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        captionEl.textContent = plate.label;
        gsap.to(mainImg, {
          autoAlpha: 0.25,
          duration: 0.18,
          overwrite: 'auto',
          onComplete: () => {
            mainImg.src = plate.src;
            mainImg.srcset = unsplashSrcset(plate.src);
            mainImg.alt = plate.alt;
            gsap.to(mainImg, { autoAlpha: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
          },
        });
      })
    );

    return btn;
  });

  const specs = createElement('dl', { class: 'yfr-chapter__specs' }, [
    createElement('div', {}, [createElement('dt', {}, ['Client']), createElement('dd', {}, [project.client])]),
    createElement('div', {}, [createElement('dt', {}, ['Floor area']), createElement('dd', {}, [project.area || 'Bespoke'])]),
    createElement('div', {}, [createElement('dt', {}, ['Timeline']), createElement('dd', {}, [project.span])]),
    createElement('div', {}, [createElement('dt', {}, ['Discipline']), createElement('dd', {}, [project.discipline || 'Interior Commission'])]),
  ]);

  const piecesList = createElement(
    'ul',
    { class: 'yfr-chapter__pieces', role: 'list' },
    project.pieces.map((piece) =>
      createElement('li', { class: 'yfr-chapter__piece' }, [
        createElement(
          'a',
          {
            href: resolveRoute(piece.url),
            class: 'yfr-chapter__piece-link',
            'data-threshold-link': 'true',
          },
          [
            createElement('span', { class: 'yfr-chapter__piece-name' }, [piece.name]),
            createElement('span', { class: 'yfr-chapter__piece-mat' }, [piece.material]),
            createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
          ]
        ),
      ])
    )
  );

  const mediaCol = createElement('div', { class: 'yfr-chapter__media' }, [
    createElement('div', { class: 'yfr-chapter__stage' }, [
      mainImg,
      createElement('div', { class: 'yfr-chapter__stage-bar' }, [captionEl, watchFilmBtn]),
    ]),
    createElement('div', { class: 'yfr-chapter__thumbs', role: 'group', 'aria-label': 'Select project photo' }, thumbButtons),
  ]);

  const copyCol = createElement('div', { class: 'yfr-chapter__copy' }, [
    createElement('div', { class: 'yfr-chapter__title-row' }, [
      createElement('span', { class: 'yfr-chapter__num', 'aria-hidden': 'true' }, [project.index]),
      createElement('div', {}, [
        createElement('p', { class: 'yfr-kicker' }, [`${project.location} · ${project.year}`]),
        createElement('h3', { class: 'yfr-chapter__title' }, [project.short]),
      ]),
    ]),
    createElement('p', { class: 'yfr-chapter__brief' }, [project.brief]),
    createElement('blockquote', { class: 'yfr-chapter__quote' }, [`“${project.quote}”`]),
    specs,
    createElement('p', { class: 'yfr-chapter__pieces-label' }, ['Specified pieces']),
    piecesList,
    createElement('div', { class: 'yfr-chapter__actions' }, [
      createElement(
        'a',
        {
          href: resolveRoute(
            buildEnquiryHref({ intent: 'room', about: project.short, from: 'completed-projects' })
          ),
          class: 'yfr-btn yfr-btn--copper',
        },
        ['Commission a similar room']
      ),
    ]),
  ]);

  const article = createElement(
    'article',
    {
      class: `yfr-chapter${isReversed ? ' yfr-chapter--reversed' : ''}`,
      id: project.id,
      'aria-label': project.title,
    },
    [mediaCol, copyCol]
  );

  return { article, cleanup: () => offs.forEach((fn) => fn()) };
}

/**
 * Mounts Section 3 (Residency Monograph Chapters).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountResidencyChapters(parent) {
  const built = PROJECTS.map((p, i) => buildChapter(p, i));
  const articles = built.map((b) => b.article);

  const section = createElement(
    'section',
    { class: 'yf-room yfr-chapters', 'aria-label': 'Completed residency monographs' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfr-chapters__head' }, [
          createElement('p', { class: 'yfr-kicker' }, ['Residency Monographs · 2023—2024']),
          createElement('h2', { class: 'yfr-heading' }, ['Three finished homes, in full.']),
        ]),
        createElement('div', { class: 'yfr-chapters__list' }, articles),
      ]),
    ]
  );

  parent.appendChild(section);

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    articles.forEach((art) => {
      const stage = art.querySelector('.yfr-chapter__stage');
      const copy = art.querySelector('.yfr-chapter__copy');
      gsap.from(stage, {
        clipPath: 'inset(0 0 14% 0)',
        autoAlpha: 0,
        y: 30,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: art,
          start: 'top 78%',
          once: true,
        },
      });
      gsap.from(copy, {
        autoAlpha: 0,
        y: 26,
        duration: 0.85,
        delay: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: art,
          start: 'top 76%',
          once: true,
        },
      });
    });
  });

  return () => {
    built.forEach((b) => b.cleanup());
    mm.revert();
  };
}
