#!/usr/bin/env node
/**
 * Yankee Furniture — Quick View dialog · light dismiss test
 *
 * The dialog now declares `closedby="any"`. Safari does not support it, so
 * the module keeps a pointer-position fallback. This exercises BOTH paths:
 *
 *   native   — the browser closes the dialog on a backdrop press
 *   fallback — `closedBy` is removed from the prototype so the fallback runs
 *
 * It also checks that a press *inside* the card never dismisses, and that
 * Esc still closes.
 *
 *   node scripts/reveal/dialog.mjs
 */
import { launch, newPage, enterSite, BASE } from './harness.mjs';

const ROUTE = '/collections/living-room/';

let failures = 0;
let checks = 0;

function check(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`   ${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

const browser = await launch();

for (const mode of ['native', 'fallback']) {
  console.log(`\n== light dismiss (${mode})`);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));

  if (mode === 'fallback') {
    // Simulate Safari: no `closedBy` in the interface.
    await page.addInitScript(() => {
      delete HTMLDialogElement.prototype.closedBy;
    });
  }

  await page.goto(BASE + ROUTE, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);
  await enterSite(page);

  const support = await page.evaluate(() => 'closedBy' in HTMLDialogElement.prototype);
  check(
    mode === 'native' ? 'browser supports closedBy' : 'browser lacks closedBy (Safari simulated)',
    mode === 'native' ? support : !support,
    `closedBy present=${support}`
  );

  // Open the quick view from the first "Quick view" trigger.
  const opened = await page.evaluate(() => {
    const target =
      document.querySelector('.yw-card__media-btn') ||
      Array.from(document.querySelectorAll('button')).find((b) =>
        /quick view/i.test(b.getAttribute('aria-label') || '')
      );
    if (!target) return false;
    target.click();
    return true;
  });
  check('quick view trigger found', opened);

  await page.waitForTimeout(700);
  const openState = await page.evaluate(() => {
    const d = document.querySelector('dialog.yw-qv');
    return { open: !!d && d.open, rect: d ? d.getBoundingClientRect().toJSON() : null };
  });
  check('dialog is open', openState.open);
  check('dialog is on screen', !!openState.rect && openState.rect.width > 100);

  const attr = await page.evaluate(() => {
    const d = document.querySelector('dialog.yw-qv');
    return { attr: d ? d.getAttribute('closedby') : null, prop: d ? d.closedBy : null };
  });
  check('dialog declares closedby="any"', attr.attr === 'any', `attr=${attr.attr} prop=${attr.prop}`);

  // A press inside the card must NOT dismiss.
  const inside = await page.evaluate(() => {
    const d = document.querySelector('dialog.yw-qv');
    const inner = d.querySelector('.yw-qv__inner');
    const r = inner.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  });
  await page.mouse.click(inside.x, inside.y);
  await page.waitForTimeout(400);
  const stillOpen = await page.evaluate(() => document.querySelector('dialog.yw-qv')?.open === true);
  check('a press inside the card does not dismiss', stillOpen);

  // A press on the backdrop must dismiss. Real mouse input — the browser's
  // own light dismiss only answers trusted events.
  const backdrop = await page.evaluate(() => {
    const d = document.querySelector('dialog.yw-qv');
    const r = d.getBoundingClientRect();
    return { x: Math.round(r.left / 2), y: Math.round(r.top / 2) };
  });
  await page.mouse.click(backdrop.x, backdrop.y);
  await page.waitForTimeout(600);
  const closedByBackdrop = await page.evaluate(() => document.querySelector('dialog.yw-qv')?.open !== true);
  check('a press on the backdrop dismisses', closedByBackdrop);

  // Esc must still close.
  await page.evaluate(() => {
    const d = document.querySelector('dialog.yw-qv');
    if (!d.open) d.showModal();
  });
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const closedByEsc = await page.evaluate(() => document.querySelector('dialog.yw-qv')?.open !== true);
  check('Escape closes the dialog', closedByEsc);

  check('no page errors', errors.length === 0, errors.slice(0, 2).join(' | '));

  await context.close();
}

console.log(`\n${'='.repeat(60)}`);
console.log(
  failures === 0 ? `ALL ${checks} DIALOG CHECKS PASSED` : `${failures} of ${checks} DIALOG CHECKS FAILED`
);
await browser.close();
process.exit(failures === 0 ? 0 : 1);
