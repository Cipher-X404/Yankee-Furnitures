/**
 * Yankee Furnitures & Design — Skeleton Key Preloader
 *
 * Vanilla ES module implementation of the Skeleton Key Preloader for Vite MPA + Tailwind CSS v4.
 * A typographic collage ("welcome to Yankee") assembles itself while the page loads,
 * while a gilded skeleton key drops in on spring physics, tracks pointer specular lighting,
 * and unlocks the keyhole to dive directly into the live site.
 *
 * @module preloader
 */

import { SITE_CONFIG } from '@data/site-config.js';
import { setSmoothScrollPaused } from '@animations/scroll-animations.js';
import { prefersReducedMotion } from '@utils/device.js';
import '@styles/preloader.css';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Fleur+De+Leah&family=Space+Grotesk:wght@400;500&family=Space+Mono&display=swap';

const FONT_PROBES = [
  '500 1em "Space Grotesk"',
  '400 1em "Space Grotesk"',
  '400 1em "Fleur De Leah"',
  '500 1em "Caveat"',
  '400 1em "Space Mono"',
];

const METALS = {
  gold: {
    stops: ['#4a2c06', '#9c6a1a', '#e9bf55', '#fff1b8', '#f0c75e', '#b07d24', '#6b440c'],
    light: '#fff3d1',
    edge: '#3a2204',
  },
  silver: {
    stops: ['#2c3036', '#7d838c', '#d4d8de', '#ffffff', '#c9ced5', '#8b9199', '#40454c'],
    light: '#ffffff',
    edge: '#22262b',
  },
  rose: {
    stops: ['#4a1d16', '#9a5242', '#e7a790', '#fff0e6', '#eaa98f', '#a8624f', '#5e2a20'],
    light: '#fff1ea',
    edge: '#3a150f',
  },
  bronze: {
    stops: ['#2e1a0c', '#6e4322', '#b9814d', '#f5d3a6', '#c48c55', '#7d4f2a', '#3c2312'],
    light: '#ffe7c7',
    edge: '#24140a',
  },
};

// Design space (1200 × 680 board)
const BOARD_W = 1200;
const BOARD_H = 680;
const FOCUS = { x: 630, y: 336 };
const HOLE = { x: 520, y: 354, r: 11 };
const REST = { x: 470, y: 506, r: 37, s: 1 };
const INSERT = { x: HOLE.x, y: HOLE.y, r: 0, s: 0.64 };
const KEY_TIP = { x: 70, y: 392 };
const SLIDE = 44;

const MIN_LOAD_MS = 1800;
const SETTLE_MS = 580;
const INSERT_MS = 780;
const TURN_MS = 560;
const OPEN_MS = 980;

// Arrival percentages for each piece of the collage
const AT = {
  greet: 1,
  key: 6,
  sup: 14,
  mono: 24,
  tag: 33,
  script: 43,
  blob: 53,
  clock: 57,
  about: 64,
  sig: 78,
};

const SKP_FONT = {
  A: '01110100011000111111100011000110001',
  B: '11110100011000111110100011000111110',
  C: '01110100011000010000100001000101110',
  D: '11110100011000110001100011000111110',
  E: '11111100001000011110100001000011111',
  F: '11111100001000011110100001000010000',
  G: '01110100011000010111100011000101111',
  H: '10001100011000111111100011000110001',
  I: '01110001000010000100001000010001110',
  J: '00111000100001000010000101001001100',
  K: '10001100101010011000101001001010001',
  L: '10000100001000010000100001000011111',
  M: '10001110111010110101100011000110001',
  N: '10001100011100110101100111000110001',
  O: '01110100011000110001100011000101110',
  P: '11110100011000111110100001000010000',
  Q: '01110100011000110001101011001001101',
  R: '11110100011000111110101001001010001',
  S: '01111100001000001110000010000111110',
  T: '11111001000010000100001000010000100',
  U: '10001100011000110001100011000101110',
  V: '10001100011000110001100010101000100',
  W: '10001100011000110101101011010101010',
  X: '10001100010101000100010101000110001',
  Y: '10001100010101000100001000010000100',
  Z: '11111000010001000100010001000011111',
  0: '01110100011001110101110011000101110',
  1: '00100011000010000100001000010001110',
  2: '01110100010000100010001000100011111',
  3: '11110000010000101110000010000111110',
  4: '00010001100101010010111110001000010',
  5: '11111100001111000001000011000101110',
  6: '00110010001000011110100011000101110',
  7: '11111000010001000100010000100001000',
  8: '01110100011000101110100011000101110',
  9: '01110100011000101111000010001001100',
};

const DEFAULT_OPTIONS = {
  durationMs: 3600,
  unlock: 'auto',
  greeting: 'welcome to',
  word: 'Yankee',
  tags: ['#yankee', '#craft', '#living', '#owerri'],
  name: 'Yankee Furnitures',
  aboutLabel: 'studio/',
  about: ['luxury pieces', 'bespoke interiors', 'made in owerri.'],
  links: ['yankeefurnitures.ng', 'owerri, nigeria'],
  signature: 'yankee studio',
  release: '1.0',
  metal: 'gold',
  paper: '#f7f3ee',
  ink: '#0d0d0f',
  hud: true,
  fontHref: FONT_HREF,
};

let activeCleanup = null;

/* ─── pure helpers ────────────────────────────────────────────────────────── */

export function skpClamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function skpSimulated(t) {
  const k = skpClamp01(t);
  if (k >= 1) return 100;
  const ease = 1 - Math.pow(1 - k, 2.4);
  const stall = 0.035 * Math.sin(k * Math.PI * 3) * Math.sin(k * Math.PI);
  return Math.max(0, Math.min(100, (ease * 0.82 + k * 0.18 - stall) * 100));
}

export function skpPad(pct) {
  const n = Math.max(0, Math.min(100, Math.floor(pct)));
  return (n < 10 ? '00' : n < 100 ? '0' : '') + n;
}

export function skpVersion(pct, release) {
  if (pct >= 100) return release;
  return '0.' + Math.max(0, Math.min(9, Math.floor(pct / 10)));
}

export function skpSplit(word) {
  const w = Array.from(String(word || '').replace(/\s+/g, ''));
  return {
    pixel: (w[0] || 'Y').toUpperCase(),
    sup: w[1] || '',
    mono: w.slice(2, 4).join(''),
    script: w.slice(4).join(''),
  };
}

export function skpGlyph(ch) {
  const bits = SKP_FONT[String(ch).toUpperCase()] || '11111111111111111111111111111111111';
  const rows = [];
  for (let r = 0; r < 7; r++) {
    const row = bits.slice(r * 5, r * 5 + 5) + '0';
    let out = '';
    for (let c = 0; c < 6; c++) {
      out += row[c] === '1' || (c > 0 && row[c - 1] === '1') ? '1' : '0';
    }
    rows.push(out);
  }
  return rows;
}

export function skpRand(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function skpPixels(rows, from, to) {
  const rand = skpRand(7);
  const cells = [];
  rows.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] === '1') cells.push({ col, row, at: row + col * 0.12 + rand() * 1.4 });
    }
  });
  const order = cells.slice().sort((a, b) => a.at - b.at);
  const n = order.length;
  order.forEach((c, i) => {
    c.at = n <= 1 ? from : from + ((to - from) * i) / (n - 1);
  });
  return cells;
}

export function skpFit(w, h) {
  if (!(w > 0) || !(h > 0)) return 1;
  return Math.max(0.3, Math.min(1.7, w / 820, h / 590));
}

export function skpZoomMax(w, h, s, r) {
  const half = Math.sqrt(w * w + h * h) / 2;
  return Math.max(1, (half * 1.08) / (r * Math.max(0.01, s)));
}

export function skpToKey(px, py, x, y, r, s, tipX, tipY) {
  const a = (r * Math.PI) / 180;
  const dx = (px - x) / s;
  const dy = (py - y) / s;
  return {
    x: tipX + dx * Math.cos(a) + dy * Math.sin(a),
    y: tipY - dx * Math.sin(a) + dy * Math.cos(a),
  };
}

export function skpHole(g) {
  const cx = 520;
  const cy = 354;
  const r = 11 + g;
  const hx = 6.5 + g * 0.6;
  const hy = cy + Math.sqrt(r * r - hx * hx);
  const bx = 9 + g;
  const by = 386 + g;
  const f = (n) => +n.toFixed(2);
  return (
    'M' + cx + ' ' + f(cy - r) +
    ' A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(cx + hx) + ' ' + f(hy) +
    ' L' + f(cx + bx) + ' ' + by +
    ' H' + f(cx - bx) +
    ' L' + f(cx - hx) + ' ' + f(hy) +
    ' A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + cx + ' ' + f(cy - r) + ' Z'
  );
}

export function skpEase(t) {
  const k = skpClamp01(t);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

/* ─── markup builders ─────────────────────────────────────────────────────── */

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildTypedHtml(text, delay = 0) {
  return Array.from(text)
    .map(
      (ch, i) =>
        `<span class="skp-ch" style="transition-delay:${delay + i * 32}ms">${escapeHtml(ch)}</span>`
    )
    .join('');
}

function buildKeySvg(uid, metalSpec) {
  const g = uid + 'g';
  const sh = uid + 's';
  const f = uid + 'f';
  const pl = uid + 'pl';
  const st = metalSpec.stops;

  return `<svg viewBox="0 0 140 400" aria-hidden="true" style="max-width:none">
    <defs>
      <linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="130" y2="150">
        ${st
          .map((c, i) => `<stop offset="${(i / (st.length - 1)).toFixed(3)}" stop-color="${c}"/>`)
          .join('')}
      </linearGradient>
      <linearGradient id="${sh}" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="80" y2="0">
        <stop offset="0" stop-color="${st[1]}"/>
        <stop offset=".3" stop-color="${st[3]}"/>
        <stop offset=".55" stop-color="${st[2]}"/>
        <stop offset="1" stop-color="${st[6]}"/>
      </linearGradient>
      <filter id="${f}" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="b"/>
        <feSpecularLighting in="b" surfaceScale="5.5" specularConstant="1.25" specularExponent="22" lighting-color="${metalSpec.light}" result="s">
          <fePointLight id="${pl}" x="40" y="60" z="150"/>
        </feSpecularLighting>
        <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
        <feDiffuseLighting in="b" surfaceScale="4" diffuseConstant="1.05" lighting-color="#ffffff" result="d">
          <feDistantLight azimuth="235" elevation="48"/>
        </feDiffuseLighting>
        <feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/>
        <feBlend in="SourceGraphic" in2="d2" mode="multiply" result="m"/>
        <feComposite in="m" in2="s2" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>
      </filter>
    </defs>
    <g class="skp-key-hit" filter="url(#${f})">
      <path d="M60 128 L52.9 109.4 A30 30 0 1 1 45.4 55.2 A30 30 0 1 1 94.6 55.2 A30 30 0 1 1 87.1 109.4 L80 128" fill="none" stroke="url(#${g})" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M70 26 C80 44 84 68 70 100 C56 68 60 44 70 26 Z" fill="url(#${g})"/>
      <path d="M66 98 C58 76 42 70 33 82 C27 92 37 104 47 96 C46 103 54 107 66 103 Z" fill="url(#${g})"/>
      <path d="M74 98 C82 76 98 70 107 82 C113 92 103 104 93 96 C94 103 86 107 74 103 Z" fill="url(#${g})"/>
      <rect x="52" y="97" width="36" height="9" rx="3.5" fill="url(#${g})"/>
      <path d="M62 106 L70 121 L78 106 Z" fill="url(#${g})"/>
      <circle cx="70" cy="66" r="3.4" fill="url(#${g})"/>
      <rect x="54" y="124" width="32" height="9" rx="4.5" fill="url(#${g})"/>
      <rect x="59" y="134" width="22" height="11" rx="5.5" fill="url(#${g})"/>
      <rect x="52" y="146" width="36" height="8" rx="4" fill="url(#${g})"/>
      <rect x="62" y="152" width="16" height="238" rx="7" fill="url(#${sh})"/>
      <rect x="58" y="246" width="24" height="8" rx="4" fill="url(#${g})"/>
      <rect x="59" y="292" width="22" height="6" rx="3" fill="url(#${g})"/>
      <path d="M76 316 H112 Q114 316 114 318 V330 H103 V341 H117 Q119 341 119 343 V357 H106 V366 H111 Q113 366 113 368 V382 Q113 386 109 386 H76 Z" fill="url(#${g})"/>
    </g>
  </svg>`;
}

function buildSwooshSvg() {
  return `<svg class="skp-tag-swoosh" viewBox="0 0 210 150" aria-hidden="true">
    <path d="M48 14 H170 C192 14 210 31 210 52 C210 70 198 84 182 89 C160 97 142 104 128 118 C116 130 112 142 108 149 C104 132 112 110 128 96 C134 91 140 88 146 86 H48 C28 86 12 70 12 50 C12 30 28 14 48 14 Z"/>
  </svg>`;
}

function buildBlobSvg(uid) {
  return `<svg viewBox="0 0 220 150" aria-hidden="true">
    <path class="skp-blob-ink" d="M30 8 C46 4 58 14 54 30 C48 56 58 92 98 104 C136 115 176 104 204 82 C214 74 222 84 214 96 C186 134 124 150 76 134 C30 118 8 80 10 46 C11 26 18 11 30 8 Z"/>
    <g class="skp-clock">
      <circle cx="112" cy="96" r="34"/>
      <circle cx="112" cy="96" r="24"/>
      <line class="skp-hand" id="${uid}hh" x1="112" y1="96" x2="112" y2="82" style="transform-origin:112px 96px"/>
      <g id="${uid}hmWrap" style="transform-origin:112px 96px">
        <line class="skp-hand skp-hand-m" x1="112" y1="96" x2="112" y2="77" style="transform-origin:112px 96px"/>
      </g>
    </g>
  </svg>`;
}

/* ─── main lifecycle ──────────────────────────────────────────────────────── */

/**
 * Mounts and runs the Skeleton Key Preloader on enabled pages.
 * @param {string} pageId
 * @param {Partial<typeof DEFAULT_OPTIONS> & { onComplete?: () => void }} [options]
 */
export function initPreloader(pageId, options = {}) {
  const enabledPages = SITE_CONFIG.features.preloader;
  if (
    activeCleanup ||
    !Array.isArray(enabledPages) ||
    !enabledPages.includes(pageId) ||
    prefersReducedMotion()
  ) {
    return;
  }

  const cfg = { ...DEFAULT_OPTIONS, ...options };
  const metalSpec = METALS[cfg.metal] || METALS.gold;
  const parts = skpSplit(cfg.word);
  const pixels = skpPixels(skpGlyph(parts.pixel), 3, 40);
  const tagList = Array.isArray(cfg.tags) && cfg.tags.length ? cfg.tags : ['#yankee'];
  const scriptSize = Math.round(
    172 * Math.min(1, 5.4 / Math.max(1, Array.from(parts.script).length))
  );
  const uid = 'skp' + Math.random().toString(36).slice(2, 8);
  const nowDate = new Date();
  const time = { h: nowDate.getHours(), m: nowDate.getMinutes() };

  const rootEl = document.createElement('div');
  rootEl.className = 'skp-root';
  rootEl.setAttribute('data-lenis-prevent', 'true');
  rootEl.style.setProperty('--skp-ink', cfg.ink);
  rootEl.style.setProperty('--skp-paper', cfg.paper);
  rootEl.style.setProperty('--skp-glint', metalSpec.stops[2]);
  rootEl.style.setProperty(
    '--skp-grotesk',
    '"Space Grotesk", "Helvetica Neue", Helvetica, Arial, sans-serif'
  );
  rootEl.style.setProperty(
    '--skp-script-face',
    '"Fleur De Leah", "Snell Roundhand", "Apple Chancery", "Brush Script MT", cursive'
  );
  rootEl.style.setProperty('--skp-hand', 'Caveat, "Segoe Print", "Bradley Hand", cursive');
  rootEl.style.setProperty(
    '--skp-mono',
    '"Space Mono", ui-monospace, Menlo, Consolas, monospace'
  );

  const ticksHtml = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r1 = i % 6 === 0 ? 84 : 87;
    return `<line x1="${(120 + Math.cos(a) * r1).toFixed(2)}" y1="${(120 + Math.sin(a) * r1).toFixed(2)}" x2="${(120 + Math.cos(a) * 92).toFixed(2)}" y2="${(120 + Math.sin(a) * 92).toFixed(2)}" style="transition-delay:${i * 18}ms"/>`;
  }).join('');

  const aboutHtml = cfg.about
    .map((line, i) => {
      const lead = i === 0 && cfg.aboutLabel ? cfg.aboutLabel + ' ' : '';
      const typedBefore =
        (cfg.aboutLabel ? cfg.aboutLabel.length + 1 : 0) + cfg.about.slice(0, i).join('').length;
      const leadHtml = lead ? `<i>${buildTypedHtml(lead)}</i>` : '';
      const lineHtml = buildTypedHtml(line, typedBefore * 32 + i * 140);
      const caretHtml = i === cfg.about.length - 1 ? '<span class="skp-caret"></span>' : '';
      return `<div>${leadHtml}${lineHtml}${caretHtml}</div>`;
    })
    .join('');

  const sigChars = Array.from(cfg.signature);
  const sigHtml = sigChars
    .map((_, i) => `<span data-locked="true" data-idx="${i}">&nbsp;</span>`)
    .join('');

  const supHtml =
    parts.sup.toLowerCase() === 'o'
      ? '<circle cx="32" cy="32" r="19" pathLength="1" transform="rotate(-90 32 32)"/>'
      : `<text x="32" y="50" text-anchor="middle">${escapeHtml(parts.sup)}</text>`;

  rootEl.innerHTML = `
    <div
      class="skp-gate"
      data-phase="${cfg.fontHref ? 'fonts' : 'load'}"
      data-lock="false"
      data-drag="false"
      data-reduced="false"
      role="progressbar"
      aria-label="Loading ${escapeHtml(cfg.name)} — ${escapeHtml(cfg.word)}"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="0"
      tabindex="-1"
    >
      <svg class="skp-paper" viewBox="0 0 ${BOARD_W} ${BOARD_H}" preserveAspectRatio="none" aria-hidden="true">
        <path fill="${escapeHtml(cfg.paper)}" fill-rule="evenodd" d="M-30000 -30000 H30000 V30000 H-30000 Z ${skpHole(0)}"/>
        <path class="skp-cap" fill="${escapeHtml(cfg.paper)}" d="${skpHole(1.2)}"/>
        <path class="skp-plug" d="${skpHole(0)}"/>
      </svg>

      <div class="skp-comp" data-ready="false" aria-hidden="true">
        <div class="skp-shake">
          <div class="skp-abs skp-greet skp-par skp-dim" data-on="false" style="--d:6">${buildTypedHtml(cfg.greeting)}</div>

          <div class="skp-abs skp-ver skp-par skp-dim" data-done="false" style="--d:10">
            <div class="skp-ver-num"></div>
            <svg viewBox="0 0 148 90" aria-hidden="true">
              <path pathLength="1" d="M118 22 C96 4 34 6 18 30 C2 56 40 80 84 76 C126 72 146 50 132 28 C124 16 104 10 88 12"/>
            </svg>
          </div>

          <div class="skp-abs skp-pixel skp-par skp-dim" style="--d:14">
            ${pixels
              .map(
                (p, i) =>
                  `<span class="skp-px" id="${uid}px${i}" data-on="false" style="left:${p.col * 30}px;top:${p.row * 30}px"></span>`
              )
              .join('')}
          </div>

          ${
            parts.sup
              ? `<div class="skp-abs skp-sup skp-par skp-dim" data-on="false" style="--d:18">
                  <svg viewBox="0 0 64 64" aria-hidden="true">${supHtml}</svg>
                </div>`
              : ''
          }

          <div class="skp-abs skp-dial skp-par" data-on="false" style="--d:9">
            <svg viewBox="0 0 240 240" aria-hidden="true">
              <g class="skp-dial-rot">
                <circle class="skp-ring-ghost" cx="120" cy="120" r="76"/>
                <circle class="skp-ring" id="${uid}ring" cx="120" cy="120" r="76" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 120 120)"/>
                <g class="skp-ticks">${ticksHtml}</g>
              </g>
              <text class="skp-mono" x="120" y="147" text-anchor="middle">${escapeHtml(parts.mono)}</text>
            </svg>
          </div>

          <div class="skp-abs skp-tag skp-par skp-dim" data-on="false" style="--d:22">
            ${buildSwooshSvg()}
            <div class="skp-pill"><span>${escapeHtml(tagList[0])}</span></div>
          </div>

          <div class="skp-abs skp-script skp-par skp-dim" data-on="false" style="--d:12;--skp-script-size:${scriptSize}px">
            <div class="skp-script-in">${escapeHtml(parts.script)}</div>
          </div>

          <div class="skp-abs skp-blob skp-par skp-dim" data-on="false" data-clock="false" style="--d:20">
            ${buildBlobSvg(uid)}
          </div>

          <div class="skp-abs skp-about skp-par skp-dim" data-on="false" style="--d:8">
            ${aboutHtml}
          </div>

          <div class="skp-abs skp-sig skp-par skp-dim" data-on="false" style="--d:5">
            ${sigHtml}
          </div>

          <div class="skp-keylayer" data-lift="false">
            <div class="skp-key" style="opacity:0">
              <div class="skp-key-in">${buildKeySvg(uid, metalSpec)}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="skp-grain" aria-hidden="true"></div>

      ${
        cfg.hud
          ? `<div class="skp-hud" aria-hidden="true">
              <span id="${uid}status">Loading — 000%</span>
              <span class="skp-hud-hint" id="${uid}hint" data-off="true">Grab the key ↗</span>
              <span class="skp-hud-links">${escapeHtml(cfg.links.join('  ·  '))}</span>
            </div>`
          : ''
      }

      <span class="skp-sr" id="${uid}sr" aria-live="polite"></span>
    </div>
  `;

  document.body.prepend(rootEl);

  // Element references
  const gateEl = rootEl.querySelector('.skp-gate');
  const paperEl = rootEl.querySelector('.skp-paper');
  const compEl = rootEl.querySelector('.skp-comp');
  const greetEl = rootEl.querySelector('.skp-greet');
  const verEl = rootEl.querySelector('.skp-ver');
  const verNumEl = rootEl.querySelector('.skp-ver-num');
  const supEl = rootEl.querySelector('.skp-sup');
  const dialEl = rootEl.querySelector('.skp-dial');
  const ringEl = rootEl.querySelector('#' + uid + 'ring');
  const tagEl = rootEl.querySelector('.skp-tag');
  const pillEl = rootEl.querySelector('.skp-pill');
  const scriptEl = rootEl.querySelector('.skp-script');
  const blobEl = rootEl.querySelector('.skp-blob');
  const hhEl = rootEl.querySelector('#' + uid + 'hh');
  const hmWrapEl = rootEl.querySelector('#' + uid + 'hmWrap');
  const aboutEl = rootEl.querySelector('.skp-about');
  const sigEl = rootEl.querySelector('.skp-sig');
  const sigSpans = Array.from(sigEl.querySelectorAll('span'));
  const keyLayerEl = rootEl.querySelector('.skp-keylayer');
  const keyEl = rootEl.querySelector('.skp-key');
  const keyInEl = rootEl.querySelector('.skp-key-in');
  const keyHitEl = rootEl.querySelector('.skp-key-hit');
  const lightEl = rootEl.querySelector('#' + uid + 'pl');
  const statusEl = rootEl.querySelector('#' + uid + 'status');
  const hintEl = rootEl.querySelector('#' + uid + 'hint');
  const srEl = rootEl.querySelector('#' + uid + 'sr');
  const pxEls = pixels.map((_, i) => rootEl.querySelector('#' + uid + 'px' + i));

  // Runtime state
  let phase = cfg.fontHref ? 'fonts' : 'load';
  let pct = 0;
  let tagIdx = 0;
  let ready = false;
  let drag = false;
  let reduced = prefersReducedMotion();
  let lastVer = null;
  let scrambleStarted = false;
  let scrambleTimer = 0;
  let phaseTimer = 0;
  let fontTimer = 0;
  let rafId = 0;
  let turnBtn = null;
  let disposed = false;

  const sim = {
    shown: 0,
    t0: performance.now(),
    phaseAt: performance.now(),
    w: 0,
    h: 0,
    s: 1,
    key: { x: 760, y: -260, r: -70, s: 1, vx: 0, vy: 0, vr: 0, vs: 0 },
    grab: null,
    pointer: { x: 0, y: 0, on: false, nx: 0, ny: 0 },
    par: { x: 0, y: 0 },
    light: { x: 40, y: 60 },
    zoom: { z: 1, cx: FOCUS.x, cy: FOCUS.y },
  };

  function syncReady() {
    if (!compEl) return;
    compEl.dataset.ready = ready && phase !== 'fonts' ? 'true' : 'false';
  }

  function syncUiState() {
    const loading = phase === 'fonts' || phase === 'load';
    const lock = phase === 'insert' || phase === 'turn' || phase === 'open';
    const on = (at) => phase !== 'fonts' && pct >= at;
    const pixelsOn = phase !== 'fonts';
    const verDone = !loading;

    gateEl.dataset.phase = phase;
    gateEl.dataset.lock = lock ? 'true' : 'false';
    gateEl.dataset.drag = drag ? 'true' : 'false';
    gateEl.dataset.reduced = reduced ? 'true' : 'false';
    gateEl.setAttribute('aria-valuenow', String(pct));
    gateEl.tabIndex = phase === 'wait' ? 0 : -1;

    if (phase === 'open' || phase === 'done') {
      rootEl.dataset.open = 'true';
    }

    keyLayerEl.dataset.lift = drag ? 'true' : 'false';
    syncReady();

    greetEl.dataset.on = on(AT.greet) ? 'true' : 'false';
    verEl.dataset.done = verDone ? 'true' : 'false';
    if (supEl) supEl.dataset.on = on(AT.sup) ? 'true' : 'false';
    dialEl.dataset.on = on(AT.mono) ? 'true' : 'false';
    tagEl.dataset.on = on(AT.tag) ? 'true' : 'false';
    scriptEl.dataset.on = on(AT.script) ? 'true' : 'false';
    blobEl.dataset.on = on(AT.blob) ? 'true' : 'false';
    blobEl.dataset.clock = on(AT.clock) ? 'true' : 'false';
    aboutEl.dataset.on = on(AT.about) ? 'true' : 'false';
    sigEl.dataset.on = on(AT.sig) ? 'true' : 'false';

    pxEls.forEach((el, i) => {
      if (el) el.dataset.on = pixelsOn && pct >= pixels[i].at ? 'true' : 'false';
    });

    // Handwritten version ticker with flip re-trigger
    const nextVer = phase === 'fonts' ? '' : skpVersion(verDone ? 100 : pct, cfg.release);
    if (nextVer !== lastVer) {
      lastVer = nextVer;
      if (nextVer) {
        verNumEl.innerHTML = `<span>${escapeHtml(nextVer)}</span>`;
      } else {
        verNumEl.innerHTML = '';
      }
    }

    // Clock hands wind from 12 to local time as page loads
    const k = skpEase(pct / 100);
    const mDeg = (360 + time.m * 6) * k;
    const hDeg = ((time.h % 12) * 30 + time.m * 0.5) * k;
    if (hhEl) hhEl.style.transform = `rotate(${hDeg.toFixed(2)}deg)`;
    if (hmWrapEl) hmWrapEl.style.transform = `rotate(${mDeg.toFixed(2)}deg)`;

    // Scramble signature once triggered
    if (on(AT.sig) && !scrambleStarted) {
      scrambleStarted = true;
      const pool = 'abcdefghijklmnopqrstuvwxyz*/#';
      let tickCount = 0;
      const updateScramble = (tc) => {
        sigChars.forEach((ch, i) => {
          const locked = tc - 8 >= i;
          const shown = locked ? ch : pool[(i * 7 + tc * 13) % pool.length];
          const span = sigSpans[i];
          if (span) {
            span.textContent = shown;
            span.dataset.locked = locked ? 'true' : 'false';
          }
        });
      };
      updateScramble(0);
      scrambleTimer = window.setInterval(() => {
        tickCount += 1;
        updateScramble(tickCount);
        if (tickCount > sigChars.length + 8) {
          window.clearInterval(scrambleTimer);
          scrambleTimer = 0;
        }
      }, 55);
    }

    // HUD status
    if (statusEl) {
      statusEl.textContent =
        phase === 'wait'
          ? ''
          : loading
            ? 'Loading — ' + skpPad(pct) + '%'
            : lock
              ? 'Unlocking'
              : 'Ready — 100%';
    }
    if (hintEl) {
      hintEl.dataset.off = !loading || pct < AT.key + 4 || reduced ? 'true' : 'false';
    }

    if (srEl) {
      srEl.textContent =
        phase === 'wait' ? 'Loaded. Press Enter to unlock.' : loading ? '' : 'Unlocked';
    }
  }

  function startUnlock() {
    if (phase !== 'wait') return;
    setPhase(reduced ? 'open' : 'insert');
  }

  function setPhase(next) {
    if (disposed || phase === next) return;
    phase = next;
    sim.phaseAt = performance.now();
    if (next === 'load') sim.t0 = performance.now();

    window.clearTimeout(phaseTimer);
    phaseTimer = 0;

    if (next === 'wait') {
      if (!turnBtn) {
        turnBtn = document.createElement('button');
        turnBtn.type = 'button';
        turnBtn.className = 'skp-turn';
        turnBtn.textContent = 'Turn the key — or drop it in the lock';
        turnBtn.addEventListener('click', startUnlock);
        gateEl.appendChild(turnBtn);
      }
    } else if (turnBtn) {
      turnBtn.remove();
      turnBtn = null;
    }

    syncUiState();

    if (next === 'settle') {
      phaseTimer = window.setTimeout(
        () => setPhase(cfg.unlock === 'key' ? 'wait' : reduced ? 'open' : 'insert'),
        SETTLE_MS
      );
    } else if (next === 'insert') {
      phaseTimer = window.setTimeout(() => setPhase('turn'), INSERT_MS);
    } else if (next === 'turn') {
      phaseTimer = window.setTimeout(() => setPhase('open'), TURN_MS);
    } else if (next === 'open') {
      phaseTimer = window.setTimeout(() => {
        setPhase('done');
        cfg.onComplete?.();
        teardown();
      }, reduced ? 760 : OPEN_MS);
    }
  }

  // Pause Lenis smooth scrolling once it mounts on the homepage, and block wheel/touch
  const preventScroll = (e) => {
    if (phase !== 'open' && phase !== 'done') {
      e.preventDefault();
      setSmoothScrollPaused(true);
    }
  };
  rootEl.addEventListener('wheel', preventScroll, { passive: false });
  rootEl.addEventListener('touchmove', preventScroll, { passive: false });
  queueMicrotask(() => {
    if (!disposed) setSmoothScrollPaused(true);
  });

  // Measure gate for camera framing
  const measure = () => {
    const b = gateEl.getBoundingClientRect();
    sim.w = b.width;
    sim.h = b.height;
    sim.s = skpFit(b.width, b.height);
    ready = b.width > 0 && b.height > 0;
    syncReady();
  };
  measure();
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  if (ro) ro.observe(gateEl);

  // Reduced-motion watcher
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMqChange = () => {
    reduced = mq.matches;
    syncUiState();
  };
  mq.addEventListener('change', onMqChange);

  // Font loader (<link> once per document)
  if (cfg.fontHref) {
    if (!document.querySelector(`link[data-skp-fonts="${cfg.fontHref}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = cfg.fontHref;
      link.setAttribute('data-skp-fonts', cfg.fontHref);
      document.head.appendChild(link);
    }
    const startLoad = () => {
      if (!disposed && phase === 'fonts') setPhase('load');
    };
    fontTimer = window.setTimeout(startLoad, 1000);
    if (document.fonts && document.fonts.load) {
      Promise.all(FONT_PROBES.map((f) => document.fonts.load(f).catch(() => null)))
        .then(startLoad)
        .catch(startLoad);
    } else {
      startLoad();
    }
  }

  // Pill tag cycling on click
  const onTagClick = () => {
    tagIdx = (tagIdx + 1) % tagList.length;
    if (pillEl) {
      pillEl.innerHTML = `<span>${escapeHtml(tagList[tagIdx])}</span>`;
    }
  };
  tagEl.addEventListener('click', onTagClick);

  // Pointer & drag handlers
  function toBoard(e) {
    const b = gateEl.getBoundingClientRect();
    const sz = sim.s * sim.zoom.z;
    return {
      x: sim.zoom.cx + (e.clientX - b.left - b.width / 2) / sz,
      y: sim.zoom.cy + (e.clientY - b.top - b.height / 2) / sz,
    };
  }

  function canGrab(ph) {
    return ph === 'load' || ph === 'settle' || ph === 'wait';
  }

  const onMove = (e) => {
    const p = toBoard(e);
    sim.pointer.x = p.x;
    sim.pointer.y = p.y;
    sim.pointer.on = e.pointerType === 'mouse' || !!sim.grab;
    if (sim.w) {
      const b = gateEl.getBoundingClientRect();
      sim.pointer.nx = ((e.clientX - b.left) / b.width) * 2 - 1;
      sim.pointer.ny = ((e.clientY - b.top) / b.height) * 2 - 1;
    }
    if (sim.grab && Math.hypot(e.clientX - sim.grab.sx, e.clientY - sim.grab.sy) > 6) {
      sim.grab.moved = true;
    }
  };

  const onLeave = () => {
    if (sim.grab) return;
    sim.pointer.on = false;
    sim.pointer.nx = 0;
    sim.pointer.ny = 0;
  };

  const onKeyDown = (e) => {
    if (reduced || !canGrab(phase) || sim.shown < AT.key) return;
    e.preventDefault();
    e.stopPropagation();
    const p = toBoard(e);
    sim.pointer.x = p.x;
    sim.pointer.y = p.y;
    sim.pointer.on = true;
    sim.grab = {
      id: e.pointerId,
      ox: p.x - sim.key.x,
      oy: p.y - sim.key.y,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
    };
    try {
      gateEl.setPointerCapture(e.pointerId);
    } catch {}
    drag = true;
    syncUiState();
  };

  const onUp = (e) => {
    const g = sim.grab;
    if (!g || g.id !== e.pointerId) return;
    sim.grab = null;
    drag = false;
    syncUiState();
    if (e.pointerType !== 'mouse') sim.pointer.on = false;
    if (phase === 'wait') {
      const near = Math.hypot(sim.key.x - HOLE.x, sim.key.y - HOLE.y) < 120;
      if (!g.moved || near) {
        startUnlock();
        return;
      }
    }
    if (!g.moved) sim.key.vr += 420 * (Math.random() > 0.5 ? 1 : -1);
  };

  const onGateKey = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && phase === 'wait') {
      e.preventDefault();
      startUnlock();
    }
  };

  gateEl.addEventListener('pointermove', onMove);
  gateEl.addEventListener('pointerleave', onLeave);
  gateEl.addEventListener('pointerup', onUp);
  gateEl.addEventListener('pointercancel', onUp);
  gateEl.addEventListener('keydown', onGateKey);
  keyHitEl?.addEventListener('pointerdown', onKeyDown);

  // Frame loop: count, key spring physics, point light, parallax, camera dive
  let last = performance.now();
  let shownInt = -1;

  function tick(now) {
    if (disposed || phase === 'done') return;

    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    const el = now - sim.phaseAt;

    // 1. Count
    if (phase === 'load') {
      const target = skpSimulated((now - sim.t0) / Math.max(1500, cfg.durationMs));
      const step = Math.min((target - sim.shown) * 0.12, (dt * 1000 * 100) / MIN_LOAD_MS);
      sim.shown = Math.max(sim.shown, sim.shown + step);
      if (target >= 100 && sim.shown > 99.6) sim.shown = 100;
      if (sim.shown >= 100) {
        sim.shown = 100;
        setPhase('settle');
      }
    } else if (phase !== 'fonts') {
      sim.shown = 100;
    }

    const si = Math.floor(sim.shown);
    if (si !== shownInt) {
      shownInt = si;
      pct = si;
      syncUiState();
    }

    if (ringEl) {
      ringEl.style.strokeDashoffset = (1 - skpClamp01((sim.shown - 6) / 90)).toFixed(4);
    }

    // 2. Key spring
    const t = now / 1000;
    const key = sim.key;
    let tx = REST.x;
    let ty = REST.y;
    let tr = REST.r;
    let ts = REST.s;
    let stiff = 120;
    let damp = 13;
    const locked = phase === 'insert' || phase === 'turn' || phase === 'open';

    if (phase === 'fonts' || (phase === 'load' && sim.shown < AT.key)) {
      tx = 760;
      ty = -260;
      tr = -70;
    } else if (locked) {
      tx = INSERT.x;
      ty = INSERT.y;
      tr = INSERT.r;
      ts = INSERT.s;
      stiff = 190;
      damp = 24;
    } else if (!reduced) {
      ty += Math.sin(t * 1.3) * 5;
      tr += Math.sin(t * 0.9) * 1.6;
      if (phase === 'wait') {
        const nudge = Math.max(0, Math.sin(t * 2.6)) * 6;
        tx += nudge * 0.6;
        ty -= nudge;
      }
    }

    if (reduced) {
      key.x = tx;
      key.y = ty;
      key.r = tr;
      key.s = ts;
    } else if (sim.grab) {
      const g = sim.grab;
      const nx = sim.pointer.x - g.ox;
      const ny = sim.pointer.y - g.oy;
      const vx = (nx - key.x) / Math.max(dt, 0.001);
      key.vx = vx;
      key.vy = (ny - key.y) / Math.max(dt, 0.001);
      key.x += (nx - key.x) * 0.55;
      key.y += (ny - key.y) * 0.55;
      const want = REST.r + Math.max(-28, Math.min(28, vx * 0.03));
      key.vr += ((want - key.r) * 160 - key.vr * 16) * dt;
      key.r += key.vr * dt;
    } else {
      key.vx += ((tx - key.x) * stiff - key.vx * damp) * dt;
      key.vy += ((ty - key.y) * stiff - key.vy * damp) * dt;
      key.vr += ((tr - key.r) * stiff - key.vr * damp) * dt;
      key.vs += ((ts - key.s) * stiff - key.vs * damp) * dt;
      key.x += key.vx * dt;
      key.y += key.vy * dt;
      key.r += key.vr * dt;
      key.s += key.vs * dt;
    }

    const slide =
      phase === 'insert'
        ? skpEase((el - 380) / 340) * SLIDE
        : phase === 'turn' || phase === 'open'
          ? SLIDE
          : 0;
    const turn = phase === 'turn' ? skpEase(el / 420) * 84 : phase === 'open' ? 84 : 0;

    if (keyEl) {
      keyEl.style.transform =
        `translate(${key.x.toFixed(2)}px,${(key.y + slide).toFixed(2)}px) ` +
        `rotate(${key.r.toFixed(2)}deg) scale(${key.s.toFixed(4)}) translate(-70px,-392px)`;
      keyEl.style.clipPath =
        slide > 0
          ? `inset(-60px -60px ${(8 + slide / key.s).toFixed(2)}px -60px)`
          : 'none';
      keyEl.style.opacity = phase === 'fonts' ? '0' : '1';
    }

    if (keyInEl) {
      keyInEl.style.transform = turn
        ? `perspective(640px) rotateY(${turn.toFixed(2)}deg)`
        : 'none';
      keyInEl.style.filter = turn ? `brightness(${(1 - turn / 220).toFixed(3)})` : 'none';
    }

    // 3. Point light (pointer in key coordinates, or idle sweep)
    let lx = 70 + Math.sin(t * 0.8) * 120;
    let ly = 140 + Math.cos(t * 0.55) * 170;
    if (sim.pointer.on) {
      const p = skpToKey(
        sim.pointer.x,
        sim.pointer.y,
        key.x,
        key.y + slide,
        key.r,
        key.s,
        KEY_TIP.x,
        KEY_TIP.y
      );
      lx = p.x;
      ly = p.y;
    }
    sim.light.x += (lx - sim.light.x) * 0.12;
    sim.light.y += (ly - sim.light.y) * 0.12;
    if (lightEl) {
      lightEl.setAttribute('x', sim.light.x.toFixed(1));
      lightEl.setAttribute('y', sim.light.y.toFixed(1));
    }

    // 4. Camera: fit collage, then dive through the keyhole
    const z0 = skpZoomMax(sim.w, sim.h, sim.s, HOLE.r);
    if (phase === 'open' && !reduced) {
      const p = skpClamp01(el / (OPEN_MS - 120));
      const e = skpEase(p);
      const zt = Math.exp(Math.log(z0) * Math.pow(p, 1.7));
      sim.zoom.z = zt;
      sim.zoom.cx = HOLE.x - ((HOLE.x - FOCUS.x) * (1 - e)) / zt;
      sim.zoom.cy = HOLE.y - ((HOLE.y - FOCUS.y) * (1 - e)) / zt;
    } else {
      sim.zoom.z = 1;
      sim.zoom.cx = FOCUS.x;
      sim.zoom.cy = FOCUS.y;
    }

    const sz = sim.s * sim.zoom.z;
    if (compEl && sim.w) {
      compEl.style.transform =
        `translate(${(sim.w / 2).toFixed(2)}px,${(sim.h / 2).toFixed(2)}px) ` +
        `scale(${sz.toFixed(5)}) ` +
        `translate(${(-sim.zoom.cx).toFixed(3)}px,${(-sim.zoom.cy).toFixed(3)}px)`;
      sim.par.x += ((reduced ? 0 : sim.pointer.nx) - sim.par.x) * 0.08;
      sim.par.y += ((reduced ? 0 : sim.pointer.ny) - sim.par.y) * 0.08;
      compEl.style.setProperty('--skp-px', sim.par.x.toFixed(4));
      compEl.style.setProperty('--skp-py', sim.par.y.toFixed(4));
    }

    if (paperEl && sim.w) {
      const vw = sim.w / sz;
      const vh = sim.h / sz;
      paperEl.setAttribute(
        'viewBox',
        `${(sim.zoom.cx - vw / 2).toFixed(4)} ${(sim.zoom.cy - vh / 2).toFixed(4)} ${vw.toFixed(4)} ${vh.toFixed(4)}`
      );
    }

    rafId = requestAnimationFrame(tick);
  }

  function teardown() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    window.clearTimeout(phaseTimer);
    window.clearTimeout(fontTimer);
    if (scrambleTimer) window.clearInterval(scrambleTimer);
    if (ro) ro.disconnect();
    mq.removeEventListener('change', onMqChange);
    rootEl.removeEventListener('wheel', preventScroll);
    rootEl.removeEventListener('touchmove', preventScroll);
    tagEl.removeEventListener('click', onTagClick);
    gateEl.removeEventListener('pointermove', onMove);
    gateEl.removeEventListener('pointerleave', onLeave);
    gateEl.removeEventListener('pointerup', onUp);
    gateEl.removeEventListener('pointercancel', onUp);
    gateEl.removeEventListener('keydown', onGateKey);
    keyHitEl?.removeEventListener('pointerdown', onKeyDown);
    setSmoothScrollPaused(false);
    rootEl.remove();
    activeCleanup = null;
  }

  activeCleanup = teardown;
  syncUiState();
  rafId = requestAnimationFrame(tick);
}

/**
 * Tears down an active preloader cleanly (e.g. on pagehide).
 */
export function destroyPreloader() {
  if (activeCleanup) {
    activeCleanup();
  }
}
