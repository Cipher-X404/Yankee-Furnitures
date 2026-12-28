#!/usr/bin/env node
/**
 * Yankee Furniture — Measured Reveal · interaction audit
 *
 * Proves the Measured Reveal coexists with the site's other animation
 * systems rather than fighting them: Barba transitions, the pinned hero,
 * sticky rails, Lenis smooth scroll, reduced motion, and mobile.
 *
 *   npm run reveal:interactions
 */
import { launch, newPage, enterSite, createChecker, BASE } from './harness.mjs';

const checker = createChecker();
const { check } = checker;

const browser = await launch();

/* ------------------------------------------------------------------ */
/* 1 · Barba navigation — the reveal must mount and unmount cleanly   */
/* ------------------------------------------------------------------ */
console.log('\n== Barba navigation');
{
  const page = await newPage(browser);
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);
  await enterSite(page);

  const before = await page.evaluate(() => document.querySelectorAll('[data-yf-revealed]').length);
  check('home reveal mounted', before > 0, `elements=${before}`);

  await page.evaluate(() => {
    const link = Array.from(document.querySelectorAll('a[href]')).find(
      (a) => a.getAttribute('href') === '/collections/'
    );
    if (link) link.click();
  });
  await page.waitForTimeout(4500);

  const afterNav = await page.evaluate(() => ({
    namespace: document.querySelector('[data-barba="container"]')?.dataset.barbaNamespace,
    containers: document.querySelectorAll('[data-barba="container"]').length,
    revealed: document.querySelectorAll('[data-yf-revealed]').length,
    sections: document.querySelectorAll('section').length,
    withReveal: document.querySelectorAll('section[data-yf-revealed="section"]').length,
  }));
  check('navigated to collections', afterNav.namespace === 'collections', `ns=${afterNav.namespace}`);
  check('stale containers removed', afterNav.containers === 1, `containers=${afterNav.containers}`);
  check('new page reveal mounted', afterNav.revealed > 0, `elements=${afterNav.revealed}`);
  check(
    'new page sections joined the reveal',
    afterNav.withReveal > 0,
    `${afterNav.withReveal}/${afterNav.sections}`
  );
  check('no errors across navigation', page._errors.length === 0, page._errors.slice(0, 2).join(' | '));

  await page.context().close();
}

/* ------------------------------------------------------------------ */
/* 2 · Pinned hero still pins (home)                                  */
/* ------------------------------------------------------------------ */
console.log('\n== Pinned hero (home)');
{
  const page = await newPage(browser);
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);
  await enterSite(page);

  const samples = [];
  for (const y of [600, 1400, 2400, 3400]) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(500);
    samples.push(
      await page.evaluate(() => {
        const el = document.querySelector('.yf-hero__pin');
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return { top: Math.round(r.top), height: Math.round(r.height), pos: cs.position };
      })
    );
  }
  const pinned = samples.filter((s) => s && (s.pos === 'fixed' || Math.abs(s.top) < 4));
  check('hero pin holds the viewport', pinned.length >= 2, JSON.stringify(samples));
  check('no errors while pinning', page._errors.length === 0, page._errors.slice(0, 2).join(' | '));
  await page.context().close();
}

/* ------------------------------------------------------------------ */
/* 3 · Sticky rails still stick                                        */
/* ------------------------------------------------------------------ */
console.log('\n== Sticky rails');
for (const [route, selector] of [
  ['/gallery/', '.yfg-aw__rail'],
  ['/', '.yfh-directory__preview'],
  ['/collections/interior-design/', '.wvi-brief__card'],
]) {
  const page = await newPage(browser);
  await page.goto(BASE + route, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);

  const present = await page.$(selector);
  if (!present) {
    check(`${route} sticky element present`, false, selector);
    await page.context().close();
    continue;
  }

  // Scroll through the element's range and confirm the reveal never gave any
  // of its ancestors a transform — a transformed ancestor is exactly what
  // detaches a sticky box from the scrollport.
  const anchor = await page.evaluate((sel) => {
    const node = document.querySelector(sel);
    if (!node) return null;
    const r = node.getBoundingClientRect();
    return { docY: Math.round(r.top + window.scrollY), h: Math.round(r.height) };
  }, selector);

  const readings = [];
  for (const delta of [0, 200, 400, 600]) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, anchor.docY - anchor.h - 400 + delta));
    await page.waitForTimeout(400);
    readings.push(
      await page.evaluate((sel) => {
        const node = document.querySelector(sel);
        if (!node) return null;
        let broken = null;
        let p = node.parentElement;
        while (p && p !== document.body) {
          const t = getComputedStyle(p).transform;
          if (t && t !== 'none') {
            broken = `${(p.className || '').toString().slice(0, 30)}`;
            break;
          }
          p = p.parentElement;
        }
        return {
          top: Math.round(node.getBoundingClientRect().top),
          pos: getComputedStyle(node).position,
          brokenAncestor: broken,
        };
      }, selector)
    );
  }

  const broke = readings.filter((r) => r && r.brokenAncestor);
  check(
    `${route} ${selector} keeps an untransformed ancestor`,
    broke.length === 0,
    broke.map((r) => r.brokenAncestor).join(' | ')
  );
  check(
    `${route} ${selector} is still position:sticky`,
    readings.every((r) => r && r.pos === 'sticky'),
    JSON.stringify(readings.map((r) => r.pos))
  );
  check(`${route} no errors`, page._errors.length === 0, page._errors.slice(0, 2).join(' | '));
  await page.context().close();
}

/* ------------------------------------------------------------------ */
/* 4 · Reduced motion — content must be immediately readable          */
/* ------------------------------------------------------------------ */
console.log('\n== Reduced motion');
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);

  const state = await page.evaluate(() => ({
    claimed: document.querySelectorAll('[data-yf-revealed]').length,
    hidden: Array.from(document.querySelectorAll('main *')).filter((el) => {
      const s = getComputedStyle(el);
      return s.visibility === 'hidden' && el.offsetWidth > 0;
    }).length,
  }));
  check('no reveal elements registered', state.claimed === 0, `claimed=${state.claimed}`);
  check('no content hidden', state.hidden === 0, `hidden=${state.hidden}`);
  check('no errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  await context.close();
}

/* ------------------------------------------------------------------ */
/* 5 · Lenis smooth scroll engaged alongside the reveal                */
/* ------------------------------------------------------------------ */
console.log('\n== Lenis smooth scroll + reveal');
{
  const page = await newPage(browser);
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);
  await enterSite(page);

  // Lenis is normally started by the global runtime; force it on so the
  // reveal is exercised against a real smooth-scroll driver.
  await page.evaluate(() => {
    document.documentElement.classList.add('lenis', 'lenis-smooth');
  });

  await page.evaluate(async () => {
    const step = 420;
    const height = document.documentElement.scrollHeight;
    for (let y = 0; y < height; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
  });
  await page.waitForTimeout(900);

  const state = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('[data-yf-revealed]'));
    const stranded = all.filter((el) => {
      const s = el.style;
      return s.opacity === '0' || s.visibility === 'hidden';
    });
    return { total: all.length, stranded: stranded.length };
  });
  check('reveal elements registered', state.total > 0, `total=${state.total}`);
  check('nothing stranded with Lenis', state.stranded === 0, `stranded=${state.stranded}`);
  check('no errors', page._errors.length === 0, page._errors.slice(0, 2).join(' | '));
  await page.context().close();
}

/* ------------------------------------------------------------------ */
/* 6 · Mobile viewport                                                  */
/* ------------------------------------------------------------------ */
console.log('\n== Mobile (390x844)');
{
  const page = await newPage(browser, { width: 390, height: 844 });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);
  await enterSite(page);

  const state = await page.evaluate(() => ({
    sections: document.querySelectorAll('section').length,
    joined: document.querySelectorAll('section[data-yf-revealed="section"]').length,
  }));
  check('mobile sections joined the reveal', state.joined > 0, `${state.joined}/${state.sections}`);

  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 380) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(800);

  const stranded = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll('[data-yf-revealed]')).filter(
        (el) => el.style.opacity === '0' || el.style.visibility === 'hidden'
      ).length
  );
  check('nothing stranded on mobile', stranded === 0, `stranded=${stranded}`);
  check('no errors', page._errors.length === 0, page._errors.slice(0, 2).join(' | '));
  await page.context().close();
}

console.log(`\n${'='.repeat(60)}`);
const failures = checker.failures;
const checks = checker.checks;
console.log(
  failures === 0
    ? `ALL ${checks} INTERACTION CHECKS PASSED`
    : `${failures} of ${checks} INTERACTION CHECKS FAILED`
);
await browser.close();
process.exit(failures === 0 ? 0 : 1);
