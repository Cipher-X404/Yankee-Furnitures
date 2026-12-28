#!/usr/bin/env node
/**
 * Yankee Furniture — Measured Reveal · visual capture
 *
 * Captures each public page at the top, caught mid-reveal, and settled, so
 * the effect can be judged by eye.
 *
 * The site opens its fullscreen menu as a threshold on interior pages and
 * the homepage opens on its "turn the key" preloader, so the capture enters
 * the site properly first — otherwise every frame would show the threshold.
 *
 *   npm run reveal:capture            # → /tmp/yankee-reveal-shots
 *   RV_SHOTS=./shots npm run reveal:capture
 */
import { launch, newPage, enterSite, BASE } from './harness.mjs';
import fs from 'node:fs';

const OUT = process.env.RV_SHOTS || '/tmp/yankee-reveal-shots';
fs.mkdirSync(OUT, { recursive: true });

const ROUTES = [
  ['home', '/'],
  ['collections', '/collections/'],
  ['living', '/collections/living-room/'],
  ['paintings', '/collections/paintings/'],
  ['about', '/about/'],
  ['gallery', '/gallery/'],
  ['showroom', '/gallery/showroom/'],
  ['contact', '/contact/'],
];

const browser = await launch();

for (const [name, route] of ROUTES) {
  const page = await newPage(browser);
  await page.goto(BASE + route, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2600);
  await enterSite(page);

  const state = await page.evaluate(() => ({
    nav: document.body.dataset.navState,
    preloader: !!document.querySelector('[data-component="preloader"]'),
    h: document.documentElement.scrollHeight,
  }));

  // Top of page — the opening viewport must be fully composed.
  await page.screenshot({ path: `${OUT}/${name}-1-top.png` });

  // Mid-page — a section caught mid-reveal.
  await page.evaluate(() => window.scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.42)));
  await page.waitForTimeout(220);
  await page.screenshot({ path: `${OUT}/${name}-2-mid.png` });

  // Same position, once the reveal has settled — must be fully composed.
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${OUT}/${name}-2b-settled.png` });

  // Further down, settled.
  await page.evaluate(() => window.scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.72)));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/${name}-3-low.png` });

  console.log(`${name}: nav=${state.nav} preloader=${state.preloader} height=${state.h}`);
  await page.context().close();
}

await browser.close();
console.log(`\nscreenshots in ${OUT}`);
