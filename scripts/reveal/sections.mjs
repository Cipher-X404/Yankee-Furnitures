#!/usr/bin/env node
/**
 * Yankee Furniture — Measured Reveal · section audit
 *
 * For every public route, list what each <section> did: joined the reveal,
 * or skipped (and why). A section may only be skipped when it carries its
 * own choreography — the pinned hero, a scrubbed stage.
 *
 *   npm run reveal:sections
 */
import { launch, newPage, BASE } from './harness.mjs';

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
let totalSections = 0;
let joined = 0;
let skipped = 0;
const skipReasons = {};

for (const route of ROUTES) {
  const page = await newPage(browser);
  await page.goto(BASE + route, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);

  const rows = await page.evaluate(() => {
    const main = document.querySelector('[data-barba="container"]') || document.body;
    return Array.from(main.querySelectorAll('section')).map((s) => ({
      cls: (s.className || '').toString().split(/\s+/).filter(Boolean).slice(0, 2).join('.'),
      state: s.dataset.yfRevealed === 'section' ? 'joined' : (s.dataset.yfRevealSkip || 'UNKNOWN'),
      plates: s.querySelectorAll('[data-yf-revealed="plate"]').length,
      inner: s.querySelectorAll('[data-yf-revealed]:not([data-yf-revealed="plate"])').length,
    }));
  });

  console.log(`\n${route}`);
  rows.forEach((r) => {
    totalSections += 1;
    if (r.state === 'joined') {
      joined += 1;
      console.log(`   joined  ${r.cls.padEnd(34)} plates=${r.plates} inner=${r.inner}`);
    } else {
      skipped += 1;
      skipReasons[r.state] = (skipReasons[r.state] || 0) + 1;
      console.log(`   skip    ${r.cls.padEnd(34)} reason=${r.state}`);
    }
  });

  await page.context().close();
}

console.log(`\n${'='.repeat(60)}`);
console.log(`sections=${totalSections}  joined=${joined}  skipped=${skipped}`);
console.log('skip reasons:', JSON.stringify(skipReasons));
await browser.close();
