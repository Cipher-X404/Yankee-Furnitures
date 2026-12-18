/**
 * Yankee Furniture — srcset upsert (run: node scripts/apply-srcset.mjs)
 * Scans every `createElement('img', { … })` call and inserts `srcset` +
 * `sizes` next to `src`. Idempotent: blocks that already carry srcset are
 * skipped. Never touches src/components/hero (locked hero constraint).
 * Non-Unsplash sources get no srcset at runtime (see src/utils/image.js).
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, relative } from 'node:path';

const SKIP = new Set([resolve('src/components/hero/mansion-hero.js')]);

/** class name → best-guess sizes attribute */
const SIZES_BY_CLASS = {
  'yf-niche__img': '(min-width: 64rem) 33vw, 50vw',
  'yf-frame__img': '(min-width: 64rem) 25vw, 50vw',
  'yf-register__thumb': '(min-width: 64rem) 18vw, 30vw',
  'yf-cast__img': '(min-width: 64rem) 50vw, 100vw',
  'yf-sheet__img': '(min-width: 64rem) 50vw, 100vw',
  'yf-proof__img': '(min-width: 64rem) 40vw, 100vw',
  'yf-fixture__img': '(min-width: 64rem) 50vw, 100vw',
  'yf-dimmer__img': '100vw',
  'yf-vignette__img': '100vw',
  'yf-anno__img': '100vw',
  'yf-hotspot__img': '100vw',
  'yf-row__img': '100vw',
  'yf-door__img': '100vw',
};
const DEFAULT_SIZES = '100vw';

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = resolve(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.js')) files.push(p);
  }
})('src');

let touched = 0;
for (const file of files) {
  if (SKIP.has(file)) continue;
  let src = readFileSync(file, 'utf8');
  if (!src.includes("createElement('img'")) continue;

  let changed = false;
  let output = '';
  let cursor = 0;

  const re = /createElement\('img',\s*\{/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const openIdx = m.index + m[0].length - 1; // position of '{'
    // Balanced brace capture (template literals hold balanced ${} pairs)
    let depth = 0;
    let end = -1;
    for (let i = openIdx; i < src.length; i += 1) {
      if (src[i] === '{') depth += 1;
      else if (src[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end === -1) continue;
    const attrs = src.slice(openIdx + 1, end);
    if (attrs.includes('srcset:')) continue;

    const srcMatch =
      attrs.match(/\n(\s*)src: ?([^]*?),\n/) || attrs.match(/\n(\s*)src,\n/);
    if (!srcMatch) continue; // e.g. imgs that set src at runtime
    const [, indent] = srcMatch;
    const srcExpr = srcMatch[2] ? srcMatch[2].trim() : 'src';

    const classMatch = attrs.match(/class: '([^']+)'/);
    const firstClass = classMatch ? classMatch[1].split(' ')[0] : '';
    const sizes = SIZES_BY_CLASS[firstClass] || DEFAULT_SIZES;

    const insertion =
      `${indent}srcset: unsplashSrcset(${srcExpr}),\n` +
      `${indent}sizes: '${sizes}',\n`;
    const insertAt = openIdx + 1 + srcMatch.index + srcMatch[0].length;
    output += src.slice(cursor, insertAt) + insertion;
    cursor = insertAt;
    changed = true;
  }
  output += src.slice(cursor);

  if (changed) {
    if (!output.includes("from '@utils/image.js'")) {
      output = output.replace(
        /(import [^]*?from '[^']+';\n)/,
        `$1import { unsplashSrcset } from '@utils/image.js';\n`
      );
    }
    writeFileSync(file, output);
    touched += 1;
    console.log('srcset ok:', relative('.', file));
  }
}
console.log(touched ? `${touched} files updated` : 'already up to date');
