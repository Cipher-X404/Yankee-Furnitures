/**
 * Yankee Furniture — 404 page ("The room that isn't in the plan")
 * Every house has a door that opens on nothing. This one sends you back to
 * the entrance — or to the front desk, where a real person answers.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold } from '@animations/threshold-transition.js';
import { createElement, qs } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';

initPage({
  pageId: 'not-found',
  onInit: () => {
    const mainEl = qs('#main-content');

    const pageContext = createScopedAnimation(mainEl, () => {
      const section = createElement(
        'section',
        { class: 'yf-room yf-lost', 'aria-label': 'Page not found' },
        [
          createElement('div', { class: 'container-shell' }, [
            createElement('p', { class: 'yf-eyebrow' }, [
              '404 · THE HOUSE HAS NO SUCH ROOM',
            ]),
            createElement('h1', { class: 'yf-enquire__title yf-lost__title' }, [
              'This room isn’t in the plan.',
            ]),
            createElement('p', { class: 'yf-lost__copy' }, [
              'The page you asked for isn’t in the house — it may have been moved, renamed, ' +
              'or never drawn. The house is still here, and so is the front desk.',
            ]),
            createElement('div', { class: 'yf-enquire__actions' }, [
              createElement(
                'a',
                { href: resolveRoute('/'), class: 'yf-enquire__primary' },
                ['Back to the entrance →']
              ),
              createElement(
                'a',
                {
                  href: resolveRoute('/contact/?intent=else&from=404'),
                  class: 'yf-enquire__secondary',
                },
                ['Or leave a note at the desk']
              ),
            ]),
            createElement('nav', { class: 'yf-lost__rooms', 'aria-label': 'The rooms' }, [
              createElement(
                'a',
                { href: resolveRoute('/collections/'), class: 'yf-lost__room' },
                ['COLLECTIONS']
              ),
              createElement(
                'a',
                { href: resolveRoute('/collections/interior-design/'), class: 'yf-lost__room' },
                ['INTERIOR DESIGN']
              ),
              createElement(
                'a',
                { href: resolveRoute('/gallery/showroom/'), class: 'yf-lost__room' },
                ['SHOWROOM']
              ),
            ]),
          ]),
        ]
      );
      mainEl.appendChild(section);
    });

    refreshScrollTriggers();
    initSmoothScroll({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    revealFromThreshold();

    return () => pageContext.revert();
  },
});
