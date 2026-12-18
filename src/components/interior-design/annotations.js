/**
 * Yankee Furniture — Interior Design S3: The Annotations (08-interior-design.md)
 * The page's outside-the-box moment: photographs carrying living annotation
 * callouts — copper pointer hairlines that draw themselves to points on the
 * image, like an architect marking up a print. Hovering a label expands its
 * margin note (fine-pointer). Mobile: numbered legend below; tap = dot pulses.
 */

import { createElement, on, qsa } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { hasFinePointer } from '@utils/device.js';

const PLATES = [
  {
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=80',
    alt: 'Completed living room annotated with design decisions',
    annotations: [
      { label: 'NATURAL LIGHT, 4PM · HARNESS IT', note: 'The seating faces the window first, the screen last.', x: 24, y: 30, lx: 6, ly: 12 },
      { label: 'PLINTH DETAIL · 12MM SHADOW GAP', note: 'Joinery floats a finger above the floor — dust never wins.', x: 55, y: 74, lx: 38, ly: 92 },
      { label: 'BRASS, CONTINUOUS · NO JOINS', note: 'One line of brass runs the whole wall. Continuity is the luxury.', x: 78, y: 40, lx: 62, ly: 16 },
    ],
  },
  {
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2000&q=80',
    alt: 'Completed seating scheme annotated with design decisions',
    annotations: [
      { label: 'SEAT HEIGHT · SET FOR CONVERSATION', note: 'Every seat at 42cm — no one perches, no one sinks alone.', x: 34, y: 62, lx: 8, ly: 86 },
      { label: 'WARMTH AT THE EDGES · LAMP, NOT CEILING', note: 'Light comes from the corners. Ceilings stay quiet.', x: 72, y: 24, lx: 55, ly: 8 },
      { label: 'TEXTURE OVER COLOUR · VELVET ON OAK', note: 'The palette is quiet so the materials can talk.', x: 58, y: 52, lx: 76, ly: 78 },
    ],
  },
];

/**
 * Mounts the two annotated plates.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initAnnotations(parent) {
  const offs = [];

  const plates = PLATES.map((plate) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('class', 'yf-anno__svg');
    svg.setAttribute('aria-hidden', 'true');

    const dots = [];

    plate.annotations.forEach((anno, index) => {
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', String(anno.lx));
      line.setAttribute('y1', String(anno.ly));
      line.setAttribute('x2', String(anno.x));
      line.setAttribute('y2', String(anno.y));
      line.setAttribute('class', 'yf-anno__line');
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(line);

      const dot = createElement('span', {
        class: 'yf-anno__dot',
        style: `left: ${anno.x}%; top: ${anno.y}%`,
        'data-anno-dot': String(index),
        'aria-hidden': 'true',
      });
      dots.push(dot);

      const label = createElement(
        'button',
        {
          type: 'button',
          class: 'yf-anno__label',
          style: `left: ${anno.lx}%; top: ${anno.ly}%`,
          'aria-expanded': 'false',
        },
        [
          createElement('span', { class: 'yf-anno__label-text' }, [anno.label]),
          createElement('span', { class: 'yf-anno__note' }, [anno.note]),
        ]
      );

      const toggle = (force) => {
        const open = force ?? !label.classList.contains('is-open');
        label.classList.toggle('is-open', open);
        label.setAttribute('aria-expanded', String(open));
        dot.classList.toggle('is-flash', open);
      };
      label.addEventListener('click', () => toggle());
      if (hasFinePointer()) {
        offs.push(on(label, 'mouseenter', () => toggle(true)));
        offs.push(on(label, 'mouseleave', () => toggle(false)));
      }

      plate._labels = plate._labels || [];
      plate._labels.push(label);
      plate._lines = plate._lines || [];
      plate._lines.push(line);
    });

    const media = createElement('div', { class: 'yf-anno__media' }, [
      createElement('img', {
        src: plate.image,
        srcset: unsplashSrcset(plate.image),
        sizes: '100vw',
        alt: plate.alt,
        class: 'yf-anno__img',
        loading: 'lazy',
        decoding: 'async',
      }),
      svg,
      ...dots,
      ...(plate._labels || []),
    ]);

    // Mobile legend (numbered, tap to pulse the dot)
    const legend = createElement(
      'ol',
      { class: 'yf-anno__legend' },
      plate.annotations.map((anno, index) => {
        const item = createElement('li', { class: 'yf-anno__legend-item' }, [
          createElement('span', { class: 'yf-anno__legend-num' }, [String(index + 1)]),
          createElement('span', {}, [anno.label]),
        ]);
        item.addEventListener('click', () => {
          dots[index].classList.remove('is-flash');
          // restart pulse
          void dots[index].offsetWidth;
          dots[index].classList.add('is-flash');
        });
        return item;
      })
    );

    return createElement('figure', { class: 'yf-anno' }, [media, legend]);
  });

  const section = createElement(
    'section',
    { class: 'yf-room yf-annotations', 'aria-label': 'The annotations — how we see rooms' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE ANNOTATIONS · HOW WE SEE ROOMS']),
        createElement('h2', { class: 'yf-ensemble__title' }, ['We draw on the photograph.']),
        createElement('div', { class: 'yf-annotations__list' }, plates),
      ]),
    ]
  );
  parent.appendChild(section);

  withMotionGuard(
    () => {
      plates.forEach((plate) => {
        const lines = plate._lines || [];
        const labels = plate._labels || [];
        lines.forEach((line) => {
          const length = Math.hypot(
            Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
            Number(line.getAttribute('y2')) - Number(line.getAttribute('y1'))
          );
          gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
        });
        gsap.set(labels, { autoAlpha: 0 });

        gsap
          .timeline({ scrollTrigger: { trigger: plate, start: 'top 72%', once: true } })
          .to(lines, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out', stagger: 0.25 })
          .to(labels, { autoAlpha: 1, duration: 0.5, ease: 'power3.out', stagger: 0.25 }, '-=0.6');
      });
    },
    () => {
      // Reduced motion: pointers fully drawn, labels visible
      qsa('.yf-anno__line', parent).forEach((line) => {
        line.style.strokeDashoffset = '0';
      });
    }
  );

  return () => offs.forEach((off) => off());
}
