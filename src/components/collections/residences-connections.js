/**
 * Yankee Furniture — Collections S7: Completed Residences Connections
 * Connects rooms and individual pieces to real Owerri residences (PROJECTS),
 * keeping piece names and material facts directly beside each room link.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { PROJECTS } from '@data/projects.js';
import { gsap } from '@animations/gsap-config.js';

/**
 * Mounts Section 7 (Completed Residences Connections).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountResidencesConnections(parent) {
  const cleanups = [];
  let activeIdx = 0;

  const mainImgEl = createElement('img', {
    src: PROJECTS[0].image,
    srcset: unsplashSrcset(PROJECTS[0].image),
    sizes: '(max-width: 1023px) 94vw, 48vw',
    alt: PROJECTS[0].alt,
    class: 'yfc-residences__img',
    loading: 'lazy',
    decoding: 'async',
  });

  const locationEl = createElement('p', { class: 'yfc-residences__loc' }, [
    `${PROJECTS[0].location} · ${PROJECTS[0].year}`,
  ]);
  const quoteEl = createElement('blockquote', { class: 'yfc-residences__quote' }, [
    `“${PROJECTS[0].quote}”`,
  ]);
  const briefEl = createElement('p', { class: 'yfc-residences__brief' }, [
    PROJECTS[0].brief,
  ]);
  const pieceListEl = createElement('ul', { class: 'yfc-residences__pieces', role: 'list' });

  function renderPieceLinks(project) {
    pieceListEl.replaceChildren();
    project.pieces.forEach((p) => {
      const item = createElement('li', { class: 'yfc-residences__piece' }, [
        createElement(
          'a',
          {
            href: resolveRoute(p.url),
            class: 'yfc-residences__piece-link',
            'data-threshold-link': 'true',
          },
          [
            createElement('span', { class: 'yfc-residences__piece-name' }, [p.name]),
            createElement('span', { class: 'yfc-residences__piece-meta' }, [
              `${p.room} · ${p.material}`,
            ]),
          ]
        ),
      ]);
      pieceListEl.appendChild(item);
    });
  }

  renderPieceLinks(PROJECTS[0]);

  const tabBtns = PROJECTS.map((proj, idx) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `yfc-residences__tab${idx === 0 ? ' is-active' : ''}`,
        'aria-pressed': String(idx === 0),
        'data-project-index': String(idx),
      },
      [proj.title.replace(/^Residency \d+ — /, '')]
    )
  );

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-room--light yfc-residences',
      'aria-label': 'Rooms installed in real Owerri homes',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfc-residences__head' }, [
          createElement('h2', { class: 'yfc-section-title yfc-section-title--dark' }, [
            'How the rooms come together in real homes.',
          ]),
          createElement('div', { class: 'yfc-residences__tabs', role: 'group', 'aria-label': 'Select residence' }, tabBtns),
        ]),
        createElement('div', { class: 'yfc-residences__grid' }, [
          createElement('div', { class: 'yfc-residences__media' }, [mainImgEl]),
          createElement('div', { class: 'yfc-residences__details' }, [
            locationEl,
            quoteEl,
            briefEl,
            createElement('p', { class: 'yfc-residences__list-label' }, ['Pieces installed in this home']),
            pieceListEl,
            createElement(
              'a',
              {
                href: resolveRoute('/gallery/completed-projects/'),
                class: 'yfc-inline-link',
              },
              ['See all completed residences →']
            ),
          ]),
        ]),
      ]),
    ]
  );

  parent.appendChild(section);

  let reduceMotion = false;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', (context) => {
    reduceMotion = context.matches;
  });

  const selectResidence = (idx) => {
    if (idx === activeIdx || !PROJECTS[idx]) return;
    activeIdx = idx;
    const proj = PROJECTS[idx];

    tabBtns.forEach((b, bIdx) => {
      const active = bIdx === idx;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    locationEl.textContent = `${proj.location} · ${proj.year}`;
    quoteEl.textContent = `“${proj.quote}”`;
    briefEl.textContent = proj.brief;
    renderPieceLinks(proj);

    if (reduceMotion) {
      mainImgEl.src = proj.image;
      mainImgEl.srcset = unsplashSrcset(proj.image);
      mainImgEl.alt = proj.alt;
      return;
    }

    gsap.to(mainImgEl, {
      autoAlpha: 0.25,
      scale: 0.985,
      duration: 0.22,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        mainImgEl.src = proj.image;
        mainImgEl.srcset = unsplashSrcset(proj.image);
        mainImgEl.alt = proj.alt;
        gsap.to(mainImgEl, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      },
    });
  };

  tabBtns.forEach((btn, idx) => {
    cleanups.push(on(btn, 'click', () => selectResidence(idx)));
  });

  cleanups.push(() => mm.revert());
  return () => cleanups.forEach((fn) => fn());
}
