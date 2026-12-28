#!/usr/bin/env node
/**
 * Yankee Furniture — Measured Reveal · opening-viewport audit
 *
 * Nothing the visitor can see on arrival may be hidden, and nothing in view
 * may stay hidden once the page has settled.
 *
 *   npm run reveal:opening
 */
import { launch, newPage, enterSite, BASE } from './harness.mjs';

const ROUTES = [
  '/',
  '/collections/',
  '/collections/living-room/',
  '/collections/dining/',
  '/collections/accent-chairs/',
  '/collections/lighting/',
  '/collections/decor/',
  '/collections/paintings/',
  '/collections/interior-design/',
  '/about/',
  '/gallery/',
  '/gallery/showroom/',
  '/gallery/completed-projects/',
  '/contact/',
];

const browser = await launch();
let problems = 0;

for (const route of ROUTES) {
  const page = await newPage(browser);
  await page.goto(BASE + route, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);
  await enterSite(page);

  const report = await page.evaluate(() => {
    const vh = window.innerHeight;
    const visibleHidden = [];
    document.querySelectorAll('[data-yf-revealed]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const inView = r.top < vh && r.bottom > 0 && r.width > 0 && r.height > 0;
      if (!inView) return;
      const cs = getComputedStyle(el);
      const hidden = cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05;
      if (hidden) {
        visibleHidden.push({
          cls: (el.className || '').toString().slice(0, 40),
          kind: el.dataset.yfRevealed,
          top: Math.round(r.top),
          h: Math.round(r.height),
          vis: cs.visibility,
          op: cs.opacity,
        });
      }
    });
    // Also: is the opening screen visually complete? Count visible text nodes.
    return { visibleHidden, vh };
  });

  const ok = report.visibleHidden.length === 0;
  if (!ok) problems += 1;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${route.padEnd(36)} hidden-in-view=${report.visibleHidden.length}` +
      (ok ? '' : ` ${JSON.stringify(report.visibleHidden.slice(0, 4))}`)
  );

  await page.context().close();
}

console.log(problems === 0 ? '\nOPENING VIEWPORT CLEAN on every route' : `\n${problems} route(s) hide visible content`);
await browser.close();
process.exit(problems === 0 ? 0 : 1);
