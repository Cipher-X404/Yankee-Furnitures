/**
 * Yankee Furniture — Home: Recently Settled (styling studies)
 * Honest, compact "Recently placed" ribbon. Every study is a concept setting /
 * styling study (never an invented client home), linked to the interior
 * directions page. Deliberately quiet — proof of the house's hand without
 * pretending to be client bragging rights.
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { roomImg } from '@components/collection-worlds/shared.js';
import { PROJECTS } from '@data/projects.js';

export function initRecentPlaced(parent) {
  const studies = PROJECTS.slice(0, 3);

  const section = createElement('section', {
    class: 'yhr',
    id: 'home-recent',
    'aria-label': 'Recently settled styling studies',
  });

  const eyebrow = createElement('p', { class: 'yhr__eyebrow' }, ['Recently settled · styling studies']);
  const title = createElement('h2', { class: 'yhr__title' }, [
    createElement('span', { class: 'yfh-line-mask' }, [createElement('span', { class: 'yfh-line' }, ['Three quiet rooms,'])]),
    ' ',
    createElement('span', { class: 'yfh-line-mask' }, [createElement('span', { class: 'yfh-line' }, ['drawn for real lives.'])]),
  ]);
  const brief = createElement('p', { class: 'yhr__brief' }, [
    'A handful of concept studies the workshop has settled this season — honest styling, not fabricated client homes.',
  ]);

  const cards = studies.map((project, i) => {
    const art = project.image.includes('/images/art/');
    const card = createElement('article', { class: 'yhr__card' }, [
      createElement('a', {
        href: resolveRoute('/gallery/completed-projects/'),
        class: 'yhr__card-media',
        'aria-label': `${project.title} — view interior directions`,
      }, [
        createElement('span', { class: 'yhr__index' }, [String(i + 1).padStart(2, '0')]),
        roomImg(project.image, project.alt, 'yhr__img', {
          sizes: '(max-width: 767px) 100vw, 31vw',
          loading: 'lazy',
        }),
        createElement('span', { class: 'yhr__scrim', 'aria-hidden': 'true' }),
        createElement('span', { class: 'yhr__meta' }, [
          createElement('span', { class: 'yhr__meta-title' }, [project.title]),
          createElement('span', { class: 'yhr__study' }, ['Concept setting · styling study']),
        ]),
      ]),
      createElement('div', { class: 'yhr__card-foot' }, [
        createElement('span', { class: 'yhr__loc' }, [`${project.location} · ${project.year}`]),
        createElement('span', { class: 'yhr__arrow', 'aria-hidden': 'true' }, ['→']),
      ]),
    ]);
    return card;
  });

  const grid = createElement('div', { class: 'yhr__grid' }, cards);

  const cta = createElement('a', {
    href: resolveRoute('/gallery/completed-projects/'),
    class: 'yhr__cta',
    'data-cursor-text': 'VIEW',
  }, [
    'See all interior directions',
    createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
  ]);

  section.appendChild(createElement('div', { class: 'container-shell yhr__inner' }, [
    createElement('div', { class: 'yhr__head' }, [eyebrow, title, brief]),
    grid,
    cta,
  ]));

  parent.appendChild(section);

  withMotionGuard(
    () => {
      gsap.from(section.querySelector('.yhr__head > *'), {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: { trigger: section, start: 'top 88%', once: true },
      });
      gsap.from(cards, {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: { trigger: grid, start: 'top 90%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
