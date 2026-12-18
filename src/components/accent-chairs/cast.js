/**
 * Yankee Furniture — Accent Chairs S1–S2 (05-accent-chairs.md)
 * The page is a playbill. S1: intro + cast list (anchor nav). S2: one chair per
 * screen — portrait, name, and a first-person voice. The chairs talk.
 * Zero pins on this page: the panels hold attention on their own.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { getLenis } from '@animations/scroll-animations.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { piecesByRoom } from '@data/pieces.js';

/**
 * Mounts S1 (threshold + cast list) and S2 (the cast panels).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initCast(parent) {
  const chairs = piecesByRoom('accent-chairs');

  /* ---------- S1 — threshold + cast list ---------- */
  const castIndex = createElement(
    'nav',
    { class: 'yf-cast-index', 'aria-label': 'The cast' },
    chairs.map((chair, index) =>
      createElement(
        'a',
        {
          href: `#soloist-${chair.id}`,
          class: 'yf-cast-index__link',
          'data-cast-anchor': `soloist-${chair.id}`,
        },
        [`${String(index + 1).padStart(2, '0')} ${chair.name.replace('The ', '').toUpperCase()}`]
      )
    )
  );

  mountThreshold(parent, {
    eyebrow: '02.03 · ACCENT CHAIRS · THE SOLOISTS',
    headline: 'Every chair has a character.',
    body:
      'Accent chairs are the soloists of a room — one seat, one statement. Meet the cast, ' +
      'and choose the character your home has been waiting for.',
    extra: castIndex,
    label: 'The Soloists',
  });

  /* ---------- S2 — the cast ---------- */
  const panels = chairs.map((chair, index) => {
    const provenanceLine = `MAKER: ${chair.provenance.maker} · YEAR: ${chair.provenance.year}`;
    const voiceEl = createElement('p', { class: 'yf-cast__voice' }, [`“${chair.voice}”`]);

    return createElement(
      'article',
      {
        class: `yf-cast__panel${index % 2 === 1 ? ' yf-cast__panel--flip' : ''}`,
        id: `soloist-${chair.id}`,
      },
      [
        createElement('div', { class: 'yf-cast__media' }, [
          createElement('img', {
            src: chair.image,
            srcset: unsplashSrcset(chair.image),
            sizes: '(min-width: 64rem) 50vw, 100vw',
            alt: chair.imageAlt,
            class: 'yf-cast__img',
            loading: 'lazy',
            decoding: 'async',
          }),
        ]),
        createElement('div', { class: 'yf-cast__text' }, [
          createElement('p', { class: 'yf-eyebrow yf-cast__role' }, [
            `SOLOIST ${String(index + 1).padStart(2, '0')} · ${chair.name.replace('The ', '').toUpperCase()}`,
          ]),
          createElement('h2', { class: 'yf-cast__name' }, [chair.name]),
          voiceEl,
          createElement('p', { class: 'yf-cast__role-line' }, [chair.role]),
          createElement('p', { class: 'yf-cast__specs yf-eyebrow' }, [chair.specs]),
          createElement('p', { class: 'yf-cast__specs yf-eyebrow' }, [provenanceLine]),
          createElement(
            'a',
            {
              href: resolveRoute(
                buildEnquiryHref({ intent: 'piece', about: chair.name, from: 'accent-chairs' })
              ),
              class: 'yf-cast__link',
            },
            ['Enquire →']
          ),
        ]),
      ]
    );
  });

  const section = createElement(
    'section',
    { class: 'yf-room yf-cast', 'aria-label': 'The cast' },
    [createElement('div', { class: 'yf-cast__list container-shell' }, panels)]
  );
  parent.appendChild(section);

  /* ---------- Cast-list smooth anchors (Lenis) ---------- */
  const offs = Array.from(castIndex.querySelectorAll('[data-cast-anchor]')).map((link) =>
    on(link, 'click', (event) => {
      const target = document.getElementById(link.getAttribute('data-cast-anchor'));
      if (!target) return;
      event.preventDefault();
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(target, { offset: -20, duration: 1.4 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    })
  );

  /* ---------- Motion: one chair at a time ---------- */
  withMotionGuard(
    () => {
      gsap.set(castIndex.children, { autoAlpha: 0, y: 12 });
      gsap.to(castIndex.children, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: castIndex, start: 'top 88%', once: true },
      });

      const mm = gsap.matchMedia();

      panels.forEach((panel) => {
        const media = panel.querySelector('.yf-cast__media');
        const img = panel.querySelector('.yf-cast__img');
        const text = panel.querySelector('.yf-cast__text');
        const voice = panel.querySelector('.yf-cast__voice');

        gsap.set(text, { autoAlpha: 0, y: 28 });
        const voiceWords = splitWordsToMasks(voice);
        gsap.set(voiceWords, { yPercent: 110 });

        gsap
          .timeline({ scrollTrigger: { trigger: panel, start: 'top 68%', once: true } })
          .add(() => media.classList.add('is-alive'))
          .to(text, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }, 0.1)
          .to(voiceWords, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.06 }, 0.25);

        // Gentle portrait parallax (desktop only)
        mm.add('(min-width: 64rem)', () => {
          const tween = gsap.fromTo(
            img,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
          return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
          };
        });
      });
    },
    () => {}
  );

  return () => offs.forEach((off) => off());
}
