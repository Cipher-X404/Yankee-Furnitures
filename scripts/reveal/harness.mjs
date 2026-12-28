#!/usr/bin/env node
/**
 * Yankee Furniture — Measured Reveal · browser harness
 *
 * Shared plumbing for the reveal audits: locating a Chromium build, opening
 * a page that records its own errors, entering the site the way a visitor
 * does (the home preloader, the interior threshold menu), and scrolling a
 * page the way a visitor does (stepped, so every ScrollTrigger fires).
 *
 * The site must already be served:
 *   npm run dev      →  http://localhost:5173
 *   npm run preview  →  http://localhost:4173
 *
 * Point the audits at another origin with RV_BASE, and at another browser
 * with RV_CHROMIUM.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const BASE = process.env.RV_BASE || 'http://localhost:5173';

/**
 * Finds a Chromium build to drive. Order: explicit env var, the Playwright
 * download cache, then the usual system binaries.
 *
 * @returns {string}
 */
export function findChromium() {
  const explicit = process.env.RV_CHROMIUM;
  if (explicit) {
    if (!fs.existsSync(explicit)) {
      throw new Error(`RV_CHROMIUM points at a file that does not exist: ${explicit}`);
    }
    return explicit;
  }

  const cacheRoot =
    process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), '.cache', 'ms-playwright');
  if (fs.existsSync(cacheRoot)) {
    const builds = fs
      .readdirSync(cacheRoot)
      .filter((name) => name.startsWith('chromium'))
      .sort()
      .reverse();
    for (const build of builds) {
      for (const rel of [
        'chrome-linux/chrome',
        'chrome-linux/headless_shell',
        'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
      ]) {
        const candidate = path.join(cacheRoot, build, rel);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }

  for (const candidate of [
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/snap/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]) {
    if (fs.existsSync(candidate)) return candidate;
  }

  throw new Error(
    'No Chromium build found. Install one with `npx playwright install chromium`, ' +
      'or set RV_CHROMIUM to the path of a Chromium/Chrome binary.'
  );
}

/** Launches the browser with the flags a headless GPU-less box needs. */
export async function launch() {
  return chromium.launch({
    executablePath: findChromium(),
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=swiftshader',
      '--enable-unsafe-swiftshader',
      '--font-render-hinting=none',
    ],
  });
}

/**
 * Opens a page and records everything it complains about, so an audit can
 * assert "this page is clean" rather than take it on trust.
 */
export async function newPage(browser, { width = 1440, height = 900 } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => errors.push(String(e && e.message ? e.message : e)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page._errors = errors;
  page._consoleErrors = consoleErrors;
  return page;
}

/** Console noise that has nothing to do with the site's own code. */
export function realErrors(page) {
  return page._consoleErrors.filter(
    (e) => !/favicon|Failed to load resource|net::ERR|404/i.test(e)
  );
}

/** Scrolls the whole page in steps so every ScrollTrigger fires. */
export async function scrollThrough(page, { step = 500, pause = 90 } = {}) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  let y = 0;
  while (y < height) {
    y += step;
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(pause);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
}

/**
 * Enters the site the way a visitor does: the homepage waits for the
 * "turn the key" preloader to be unlocked, and interior pages open with the
 * fullscreen menu as a threshold. Both are the site's own design, so an
 * audit that skipped them would be testing a page no visitor ever sees.
 */
export async function enterSite(page, { timeout = 40000 } = {}) {
  const deadline = Date.now() + timeout;

  // Homepage preloader — click the key, then wait for the loader to leave.
  for (let i = 0; i < 60; i += 1) {
    const state = await page.evaluate(() => ({
      key: !!document.querySelector('.skp-turn'),
      root: !!document.querySelector('.skp-root'),
    }));
    if (!state.root) break;
    if (state.key) await page.evaluate(() => document.querySelector('.skp-turn')?.click());
    await page.waitForTimeout(300);
    if (Date.now() > deadline) break;
  }

  // Threshold menu — close it.
  for (let i = 0; i < 16; i += 1) {
    const open = await page.evaluate(() => document.body.dataset.navState === 'open');
    if (!open) break;
    await page.evaluate(() => document.querySelector('[data-nav-close]')?.click());
    await page.waitForTimeout(300);
  }

  await page.waitForTimeout(1200);
}

/** A tiny assertion recorder shared by the audits. */
export function createChecker() {
  let failures = 0;
  let checks = 0;
  return {
    check(name, ok, detail = '') {
      checks += 1;
      if (!ok) failures += 1;
      console.log(`   ${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
      return ok;
    },
    get failures() {
      return failures;
    },
    get checks() {
      return checks;
    },
  };
}
