/**
 * Yankee Furniture — Completed Projects S5: Client Voices Stage (Light Paper)
 * Monumental italic Cormorant Garamond quote wall with interactive residency
 * tabs that cross-fade the client's voice, room image, and project metadata.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { PROJECTS } from '@data/projects.js';
import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';

/**
 * Mounts Section 5 (Client Voices Stage).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountVoicesWall(parent) {
  const offs = [];
  let activeIdx = 0;

  const quoteEl = createElement('blockquote', { class: 'yfr-voices__quote' }, [
    `“${PROJECTS[0].quote}”`,
  ]);
  const clientEl = createElement('p', { class: 'yfr-voices__attr' }, [
    `${PROJECTS[0].client} · ${PROJECTS[0].short} · ${PROJECTS[0].year}`,
  ]);
  const imgEl = createElement('img', {
    src: PROJECTS[0].image,
    srcset: unsplashSrcset(PROJECTS[0].image),
    sizes: '(max-width: 1023px) 92vw, 34vw',
    alt: PROJECTS[0].alt,
    class: 'yfr-voices__img',
    loading: 'lazy',
    decoding: 'async',
  });

  const tabs = PROJECTS.map((proj, idx) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `yfr-voices__tab${idx === 0 ? ' is-active' : ''}`,
        'aria-pressed': String(idx === 0),
      },
      [proj.client]
    )
  );

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-room--light yfr-voices',
      'aria-label': 'Client voices from completed residences',
    },
    [
      createElement('div', { class: 'container-shell yfr-voices__grid' }, [
        createElement('div', { class: 'yfr-voices__stage' }, [
          createElement('p', { class: 'yfr-kicker yfr-kicker--dark' }, ['In The Residents’ Words']),
          quoteEl,
          clientEl,
          createElement('div', { class: 'yfr-voices__tabs', role: 'group', 'aria-label': 'Choose client voice' }, tabs),
        ]),
        createElement('div', { class: 'yfr-voices__media' }, [imgEl]),
      ]),
    ]
  );

  parent.appendChild(section);

  const selectVoice = (idx) => {
    if (idx === activeIdx || !PROJECTS[idx]) return;
    activeIdx = idx;
    const proj = PROJECTS[idx];

    tabs.forEach((t, tIdx) => {
      const active = tIdx === idx;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-pressed', String(active));
    });

    if (prefersReducedMotion()) {
      quoteEl.textContent = `“${proj.quote}”`;
      clientEl.textContent = `${proj.client} · ${proj.short} · ${proj.year}`;
      imgEl.src = proj.image;
      imgEl.srcset = unsplashSrcset(proj.image);
      imgEl.alt = proj.alt;
      return;
    }

    gsap.to([quoteEl, clientEl, imgEl], {
      autoAlpha: 0,
      y: 10,
      duration: 0.2,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        quoteEl.textContent = `“${proj.quote}”`;
        clientEl.textContent = `${proj.client} · ${proj.short} · ${proj.year}`;
        imgEl.src = proj.image;
        imgEl.srcset = unsplashSrcset(proj.image);
        imgEl.alt = proj.alt;
        gsap.to([quoteEl, clientEl, imgEl], {
          autoAlpha: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      },
    });
  };

  tabs.forEach((tab, idx) => offs.push(on(tab, 'click', () => selectVoice(idx))));

  return () => offs.forEach((fn) => fn());
}
