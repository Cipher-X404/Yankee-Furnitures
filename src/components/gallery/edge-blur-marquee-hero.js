/**
 * Yankee Furniture — Edge Blur Marquee Hero (Vanilla JS WebGL Port)
 * Adapted directly from the EdgeBlurMarqueeHero WebGL single-pass tunnel shader
 * for Yankee Furniture's Vanilla JS + GSAP + Tailwind v4 + Lenis + Remix Icon stack.
 *
 * Features:
 *   - Single-pass WebGL fragment shader: 3 endless drifting image rows with
 *     curved tunnel melt, stretch, smear, blur, subtle optical dispersion & wobble
 *   - Drag / swipe any row (or all rows) with inertial fling momentum
 *   - Keyboard ArrowLeft / ArrowRight nudging + hover pause option
 *   - Automatic flat CSS marquee fallback if WebGL or CORS atlas upload fails
 *   - IntersectionObserver off-screen pause & ResizeObserver responsive sizing
 *   - Respects prefers-reduced-motion live and frees all GPU resources on destroy
 */

import { createElement, on } from '@utils/dom.js';
import { onReducedMotionChange, prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';

const VERT = 'attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }';

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uCard; uniform vec2 uGrid;
uniform vec4 uPos; uniform vec4 uCnt; uniform vec4 uOff;
uniform float uRows; uniform float uPitch; uniform float uStep; uniform float uRadius;
uniform float uBlur; uniform float uStretch; uniform float uSmear; uniform float uRainbow;
uniform float uFade; uniform float uFadeY; uniform float uTime; uniform float uWobble;
uniform float uEdge; uniform float uStart; uniform float uDepth; uniform float uCurve; uniform float uRepeat;
uniform sampler2D uTex;
float pick(vec4 v, float r) { return r < 0.5 ? v.x : (r < 1.5 ? v.y : (r < 2.5 ? v.z : v.w)); }
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 card(vec2 q) {
  vec2 c = uRes * 0.5;
  float dy = q.y - c.y;
  float rr = floor(dy / uPitch + uRows * 0.5);
  if (uRepeat < 0.5 && (rr < 0.0 || rr > uRows - 1.0)) return vec4(0.0);
  float rc = (rr - (uRows - 1.0) * 0.5) * uPitch;
  float r = rr - uRows * floor((rr + 0.5) / uRows);
  float f = (q.x - c.x) / uStep + pick(uPos, r);
  float s = floor(f + 0.5);
  vec2 l = vec2((f - s) * uStep, dy - rc);
  float a = clamp(0.5 - box(l, uCard * 0.5, uRadius), 0.0, 1.0);
  if (a <= 0.0) return vec4(0.0);
  float cnt = max(pick(uCnt, r), 1.0);
  float idx = floor(mod(s + 0.5, cnt)) + pick(uOff, r);
  float col = floor(mod(idx + 0.5, uGrid.x));
  float row = floor((idx + 0.5) / uGrid.x);
  vec2 uv = clamp(l / uCard + 0.5, 0.002, 0.998);
  vec3 rgb = texture2D(uTex, (vec2(col, row) + uv) / uGrid).rgb;
  return vec4(rgb * a, a);
}
vec2 warp(vec2 d, float k, float e) {
  float e2 = e * e;
  float ny = min(abs(d.y) / max(1.0, uRes.y * 0.5), 1.2);
  float z = 1.0 + uDepth * e2 * k;
  float sy = d.y / (z * (1.0 + uStretch * e2 * k * (0.55 + 0.45 * ny)));
  float sx = d.x * (1.0 - uSmear * e2 * k * 0.35) / z;
  sx += uWobble * e * uCard.x * 0.05 * sin(d.y * 6.0 / uCard.y + uTime * 1.3);
  sy += uWobble * e * uCard.y * 0.03 * sin(d.x * 4.0 / uCard.x - uTime * 1.1);
  return uRes * 0.5 + vec2(sx, sy);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 d0 = p - uRes * 0.5;
  float xn = d0.x / uEdge;
  vec2 d = vec2(d0.x, d0.y / (1.0 + uCurve * xn * xn));
  float e = smoothstep(uStart, 1.1, abs(d.x) / uEdge);
  vec4 col;
  if (e < 0.003) {
    col = card(uRes * 0.5 + d);
  } else {
    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0); float aSum = 0.0;
    float dir = d.x < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 12; i++) {
      float t = float(i) / 11.0;
      float k = 1.0 + (t - 0.5) * uRainbow * 0.9;
      vec2 j = vec2((t - 0.5) * uBlur * e * 2.0 * dir, (fract(t * 7.13) - 0.5) * uBlur * e * 0.7);
      vec4 sm = card(warp(d + j, k, e));
      vec3 w = vec3(1.0 - smoothstep(0.0, 0.55, t), 1.0 - abs(t - 0.5) * 1.8, smoothstep(0.45, 1.0, t));
      w = mix(vec3(1.0), max(w, 0.0), clamp(uRainbow, 0.0, 1.0));
      acc += sm.rgb * w; ws += w; aSum += sm.a;
    }
    col = vec4(acc / max(ws, vec3(0.0001)), aSum / 12.0);
  }
  float fx = p.x / uRes.x;
  float fy = p.y / uRes.y;
  float fd = max(uFade, 0.0001);
  float fe = max(uFadeY, 0.0001);
  col *= smoothstep(0.0, fd, fx) * smoothstep(0.0, fd, 1.0 - fx);
  col *= smoothstep(0.0, fe, fy) * smoothstep(0.0, fe, 1.0 - fy);
  gl_FragColor = col;
}
`;

const UNIFORMS = [
  'uRes', 'uCard', 'uGrid', 'uPos', 'uCnt', 'uOff', 'uRows', 'uPitch', 'uStep', 'uRadius',
  'uBlur', 'uStretch', 'uSmear', 'uRainbow', 'uFade', 'uFadeY', 'uTime', 'uWobble', 'uEdge',
  'uStart', 'uDepth', 'uCurve', 'uRepeat', 'uTex',
];

function mod(n, m) {
  return ((n % m) + m) % m;
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function rotate(list, by) {
  if (!list.length) return list;
  const k = mod(by, list.length);
  return list.slice(k).concat(list.slice(0, k));
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function freeGL(gl, parts) {
  if (!gl || gl.isContextLost()) return;
  gl.useProgram(null);
  if (parts.prog) {
    if (parts.vs) gl.detachShader(parts.prog, parts.vs);
    if (parts.fs) gl.detachShader(parts.prog, parts.fs);
    gl.deleteProgram(parts.prog);
  }
  if (parts.vs) gl.deleteShader(parts.vs);
  if (parts.fs) gl.deleteShader(parts.fs);
  if (parts.buf) gl.deleteBuffer(parts.buf);
  if (parts.tex) gl.deleteTexture(parts.tex);
}

function initGL(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !prog) {
    freeGL(gl, { vs, fs, prog });
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    freeGL(gl, { vs, fs, prog });
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  const tex = gl.createTexture();
  if (!buf || !tex) {
    freeGL(gl, { vs, fs, prog, buf, tex });
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const u = {};
  UNIFORMS.forEach((name) => {
    u[name] = gl.getUniformLocation(prog, name);
  });
  const maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048);
  return { gl, prog, vs, fs, buf, tex, u, maxTex };
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    // Only request CORS mode for genuinely cross-origin URLs so same-origin images
    // share one browser cache entry with plain <img> tags (no duplicate download).
    if ((src.indexOf('http://') === 0 || src.indexOf('https://') === 0) && src.indexOf(window.location.origin) !== 0) {
      img.crossOrigin = 'anonymous';
    }
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function buildAtlas(srcs, ratio, maxTex) {
  const n = Math.max(1, srcs.length);
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  let cw = Math.min(640, Math.floor(maxTex / cols));
  let ch = Math.round(cw / ratio);
  if (ch * rows > maxTex) {
    ch = Math.floor(maxTex / rows);
    cw = Math.round(ch * ratio);
  }
  const canvas = document.createElement('canvas');
  canvas.width = cols * cw;
  canvas.height = rows * ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgs = await Promise.all(srcs.map(loadImage));
  imgs.forEach((img, i) => {
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    if (!img || !img.naturalWidth) {
      ctx.fillStyle = '#1b1b20';
      ctx.fillRect(x, y, cw, ch);
      return;
    }
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, cw, ch);
    ctx.clip();
    ctx.drawImage(img, x + (cw - w) / 2, y + (ch - h) / 2, w, h);
    ctx.restore();
  });

  return { canvas, cols, rows };
}

/**
 * Mounts the Edge Blur Marquee Hero inside `parent`.
 * @param {HTMLElement} parent
 * @param {object} config
 * @returns {{ el: HTMLElement, destroy: () => void }}
 */
export function mountEdgeBlurMarqueeHero(parent, config = {}) {
  const opts = {
    images: [],
    rowImages: null,
    rows: 3,
    directions: ['ltr', 'rtl', 'ltr'],
    repeatRows: false,
    speed: 34,
    draggable: true,
    dragMode: 'row',
    hoverPause: false,
    cardWidth: 340,
    cardHeight: 250,
    phoneCardWidth: 168,
    phoneCardHeight: 128,
    cardGap: 24,
    rowGap: 24,
    radius: 6,
    sharp: 52,
    curve: 84,
    depth: 66,
    blur: 16,
    stretch: 132,
    smear: 50,
    rainbow: 20,
    wobble: 16,
    sideFade: 5,
    edgeFade: 8,
    backdrop: true,
    backdropShape: 'oval',
    backdropWidth: 58,
    backdropHeight: 62,
    backdropSoftness: 24,
    backdropOpacity: 84,
    backdropBlur: 12,
    eyebrow: 'YANKEE FURNITURE · OWERRI ARCHIVE',
    headline: 'Rooms, objects & quiet craft.',
    subheadline:
      'Three drifting rows from our workshop and residences. Drag any row sideways, or step down into the full edit.',
    buttonText: 'Browse the edit',
    buttonHref: '#gallery-catalog',
    secondaryText: 'Visit showroom',
    secondaryHref: '/gallery/showroom/',
    contentWidth: 680,
    background: '#0D0D0F',
    backdropColor: '#0D0D0F',
    headlineColor: '#F7F3EE',
    subheadlineColor: '#B9B9C4',
    ...config,
  };

  const rowCount = clamp(Math.round(opts.rows || 3), 1, 3);
  const clean = (list) => (list || []).filter((p) => p && p.src);
  const perRow = (opts.rowImages || []).map(clean);
  const firstList = perRow.find((l) => l.length) || clean(opts.images);
  const rowLists = [];
  for (let r = 0; r < rowCount; r += 1) {
    if (perRow[r] && perRow[r].length) {
      rowLists.push(perRow[r]);
    } else {
      rowLists.push(rotate(firstList, Math.ceil((firstList.length * r) / rowCount)));
    }
  }

  const counts = rowLists.map((l) => l.length);
  const offsets = [];
  let total = 0;
  rowLists.forEach((l) => {
    offsets.push(total);
    total += l.length;
  });
  const allSrcs = rowLists.reduce((acc, l) => acc.concat(l.map((p) => p.src)), []);

  // Build DOM
  const hintId = 'ebm-hint-gallery';
  const canvasEl = createElement('canvas', {
    class: 'yfg-marquee__canvas',
    'aria-hidden': 'true',
  });

  const flatWrap = createElement('div', {
    class: 'yfg-marquee__flat',
    'aria-hidden': 'true',
    hidden: true,
  });

  const softPct = clamp(opts.backdropSoftness, 0, 50);
  const edge = (dir) =>
    `linear-gradient(${dir}, transparent 0%, #000 ${softPct}%, #000 ${100 - softPct}%, transparent 100%)`;
  const panelMask =
    opts.backdropShape === 'oval'
      ? `radial-gradient(closest-side, #000 ${100 - softPct * 2}%, transparent 100%)`
      : `${edge('to right')}, ${edge('to bottom')}`;

  const backdropBlurEl = opts.backdrop && opts.backdropBlur > 0
    ? createElement('div', {
        class: 'yfg-marquee__backdrop-blur',
        'aria-hidden': 'true',
      })
    : null;

  const backdropSolidEl = opts.backdrop && opts.backdropOpacity > 0
    ? createElement('div', {
        class: 'yfg-marquee__backdrop-solid',
        'aria-hidden': 'true',
      })
    : null;

  const applyPanelBox = (el, widthPx) => {
    if (!el) return;
    const isSmall = widthPx < 810;
    const panelW = isSmall ? Math.max(opts.backdropWidth, 92) : opts.backdropWidth;
    el.style.width = `${clamp(panelW, 5, 100)}%`;
    el.style.height = `${clamp(opts.backdropHeight, 5, 100)}%`;
    el.style.webkitMaskImage = panelMask;
    el.style.maskImage = panelMask;
    if (opts.backdropShape !== 'oval') {
      el.style.webkitMaskComposite = 'source-in';
      el.style.maskComposite = 'intersect';
    }
  };

  if (backdropBlurEl) {
    backdropBlurEl.style.backdropFilter = `blur(${opts.backdropBlur}px)`;
    backdropBlurEl.style.webkitBackdropFilter = `blur(${opts.backdropBlur}px)`;
  }
  if (backdropSolidEl) {
    backdropSolidEl.style.background = opts.backdropColor || opts.background;
    backdropSolidEl.style.opacity = String(clamp(opts.backdropOpacity, 0, 100) / 100);
  }

  const eyebrowEl = createElement('p', { class: 'yfg-marquee__eyebrow' }, [opts.eyebrow]);
  const headlineEl = createElement(
    'h1',
    { class: 'yfg-marquee__headline', id: 'gallery-heading' },
    [opts.headline]
  );
  const subEl = createElement('p', { class: 'yfg-marquee__subheadline' }, [opts.subheadline]);

  const primaryBtn = createElement(
    'a',
    {
      href: opts.buttonHref,
      class: 'yfg-marquee__cta yfg-marquee__cta--primary',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.22',
    },
    [
      createElement('span', {}, [opts.buttonText]),
      createElement('i', { class: 'ri-arrow-down-line', 'aria-hidden': 'true' }),
    ]
  );

  const secondaryBtn = opts.secondaryText
    ? createElement(
        'a',
        {
          href: resolveRoute(opts.secondaryHref || '/gallery/showroom/'),
          class: 'yfg-marquee__cta yfg-marquee__cta--secondary',
          'data-cursor-magnetic': 'true',
          'data-magnetic-strength': '0.2',
        },
        [
          createElement('span', {}, [opts.secondaryText]),
          createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
        ]
      )
    : null;

  const actionsEl = createElement(
    'div',
    { class: 'yfg-marquee__actions' },
    secondaryBtn ? [primaryBtn, secondaryBtn] : [primaryBtn]
  );

  const dragHintEl = createElement('p', { class: 'yfg-marquee__drag-hint', 'aria-hidden': 'true' }, [
    createElement('i', { class: 'ri-arrow-left-right-line' }),
    createElement('span', {}, ['Drag rows sideways to look']),
  ]);

  const contentInner = createElement(
    'div',
    { class: 'yfg-marquee__content-inner' },
    [eyebrowEl, headlineEl, subEl, actionsEl, dragHintEl]
  );
  contentInner.style.maxWidth = `${opts.contentWidth}px`;

  const contentWrap = createElement('div', { class: 'yfg-marquee__content' }, [contentInner]);

  const srHint = createElement('p', { id: hintId, class: 'visually-hidden' }, [
    'Use the Left and Right arrow keys to nudge the drifting image rows, or drag any row horizontally with a mouse or touch.',
  ]);

  const uniqueAlts = [];
  rowLists.forEach((list) =>
    list.forEach((p) => {
      if (p.alt && !uniqueAlts.includes(p.alt) && uniqueAlts.length < 24) {
        uniqueAlts.push(p.alt);
      }
    })
  );
  const srList = createElement(
    'ul',
    { class: 'visually-hidden', 'aria-label': 'Images in the gallery marquee' },
    uniqueAlts.map((alt) => createElement('li', {}, [alt]))
  );

  const rootEl = createElement(
    'section',
    {
      class: 'yfg-marquee',
      'data-component': 'gallery-marquee-hero',
      role: 'region',
      'aria-roledescription': 'image marquee',
      'aria-labelledby': 'gallery-heading',
      'aria-describedby': hintId,
      'aria-keyshortcuts': 'ArrowLeft ArrowRight',
      tabindex: '0',
    },
    [
      canvasEl,
      flatWrap,
      ...(backdropBlurEl ? [backdropBlurEl] : []),
      ...(backdropSolidEl ? [backdropSolidEl] : []),
      contentWrap,
      srHint,
      srList,
    ]
  );
  rootEl.style.background = opts.background;
  rootEl.style.touchAction = opts.draggable ? 'pan-y' : 'auto';
  rootEl.style.cursor = opts.draggable ? 'grab' : 'default';

  parent.appendChild(rootEl);

  // Runtime state
  let reducedMotion = prefersReducedMotion();
  let isInView = true;
  let size = { w: rootEl.clientWidth || window.innerWidth || 1200, h: rootEl.clientHeight || 720 };
  let glState = null;
  let glOk = null; // null = untried, true = active, false = flat fallback
  let atlasInfo = null;
  let atlasBuildId = 0;
  let lastRatio = 0;
  let flatRowEls = [];
  let dirty = true;
  let rafId = 0;
  let lastTime = 0;
  let alive = true;
  let hovered = false;

  const pos = [0.15, 0.55, 0.35, 0];
  const vel = [0, 0, 0, 0];
  const drag = {
    active: false,
    rows: [],
    x: 0,
    starts: [],
    lastX: 0,
    lastT: 0,
    v: 0,
  };

  const getMetrics = () => {
    const small = size.w < 810;
    const gapY = small ? Math.round(opts.rowGap * 0.6) : opts.rowGap;
    const gapX = small ? Math.round(opts.cardGap * 0.6) : opts.cardGap;
    const cardW = Math.max(24, small ? opts.phoneCardWidth : opts.cardWidth);
    const cardH = Math.max(24, small ? opts.phoneCardHeight : opts.cardHeight);
    const pitch = cardH + gapY;
    const step = cardW + gapX;
    const safeRatio = Math.round(clamp(cardW / cardH, 0.2, 5) * 50) / 50;
    const edgeSpan = Math.max(size.w / 2, 300);
    return { small, cardW, cardH, pitch, step, safeRatio, edgeSpan };
  };

  const buildFlatFallback = () => {
    const { cardW, cardH, pitch, step } = getMetrics();
    canvasEl.style.display = 'none';
    flatWrap.hidden = false;

    const fadeX = clamp(opts.sideFade, 0, 40);
    const fadeY = clamp(opts.edgeFade, 0, 40);
    const mask =
      `linear-gradient(to right, transparent 0%, #000 ${fadeX}%, #000 ${100 - fadeX}%, transparent 100%), ` +
      `linear-gradient(to bottom, transparent 0%, #000 ${fadeY}%, #000 ${100 - fadeY}%, transparent 100%)`;
    flatWrap.style.webkitMaskImage = mask;
    flatWrap.style.maskImage = mask;
    flatWrap.style.webkitMaskComposite = 'source-in';
    flatWrap.style.maskComposite = 'intersect';

    flatRowEls = rowLists.map((list, r) => {
      const n = list.length || 1;
      const c0 = Math.ceil(size.w / (2 * n * step)) + 1;
      const copies = c0 * 2 + 1;
      const rc = (r - (rowCount - 1) / 2) * pitch;
      const tx = size.w / 2 - cardW / 2 - (mod(pos[r], n) + c0 * n) * step;

      const rowEl = createElement('div', { class: 'yfg-marquee__flat-row' });
      rowEl.style.top = `${size.h / 2 + rc - cardH / 2}px`;
      rowEl.style.height = `${cardH}px`;
      rowEl.style.transform = `translateX(${tx.toFixed(2)}px)`;

      for (let c = 0; c < copies; c += 1) {
        list.forEach((p, i) => {
          const j = c * n + i;
          const img = createElement('img', {
            src: p.src,
            alt: '',
            draggable: 'false',
            loading: 'lazy',
            decoding: 'async',
            class: 'yfg-marquee__flat-img',
          });
          img.style.left = `${j * step}px`;
          img.style.width = `${cardW}px`;
          img.style.height = `${cardH}px`;
          img.style.borderRadius = `${opts.radius}px`;
          rowEl.appendChild(img);
        });
      }
      return rowEl;
    });

    flatWrap.replaceChildren(...flatRowEls);
  };

  const rebuildAtlas = (ratio) => {
    if (!glOk || !glState || !allSrcs.length || ratio === lastRatio) return;
    lastRatio = ratio;
    const myId = (atlasBuildId += 1);
    buildAtlas(allSrcs, ratio, glState.maxTex).then((atlas) => {
      if (!alive || myId !== atlasBuildId || !atlas || !glState) return;
      const gl = glState.gl;
      gl.bindTexture(gl.TEXTURE_2D, glState.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
      } catch {
        glOk = false;
        buildFlatFallback();
        return;
      }
      atlasInfo = { cols: atlas.cols, rows: atlas.rows };
      dirty = true;
      if (isInView) draw(performance.now());
    });
  };

  const draw = (time) => {
    const m = getMetrics();
    if (glOk === false) {
      for (let r = 0; r < rowCount; r += 1) {
        const el = flatRowEls[r];
        const n = counts[r] || 1;
        if (!el) continue;
        const c0 = Math.ceil(size.w / (2 * n * m.step)) + 1;
        const t = size.w / 2 - m.cardW / 2 - (mod(pos[r], n) + c0 * n) * m.step;
        el.style.transform = `translateX(${t.toFixed(2)}px)`;
      }
      return true;
    }

    if (!glState || !atlasInfo) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = Math.max(1, Math.round(size.w * dpr));
    const H = Math.max(1, Math.round(size.h * dpr));
    if (canvasEl.width !== W || canvasEl.height !== H) {
      canvasEl.width = W;
      canvasEl.height = H;
    }

    const { gl, u } = glState;
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uRes, W, H);
    gl.uniform2f(u.uCard, m.cardW * dpr, m.cardH * dpr);
    gl.uniform2f(u.uGrid, atlasInfo.cols, atlasInfo.rows);
    gl.uniform4f(u.uPos, pos[0], pos[1], pos[2], pos[3]);
    gl.uniform4f(u.uCnt, counts[0] || 1, counts[1] || 1, counts[2] || 1, 1);
    gl.uniform4f(u.uOff, offsets[0] || 0, offsets[1] || 0, offsets[2] || 0, 0);
    gl.uniform1f(u.uRows, rowCount);
    gl.uniform1f(u.uPitch, m.pitch * dpr);
    gl.uniform1f(u.uStep, m.step * dpr);
    gl.uniform1f(u.uRadius, Math.min(opts.radius, m.cardW / 2, m.cardH / 2) * dpr);
    gl.uniform1f(u.uBlur, opts.blur * dpr);
    gl.uniform1f(u.uStretch, opts.stretch / 100);
    gl.uniform1f(u.uDepth, opts.depth / 100);
    gl.uniform1f(u.uCurve, opts.curve / 100);
    gl.uniform1f(u.uRepeat, opts.repeatRows ? 1 : 0);
    gl.uniform1f(u.uSmear, opts.smear / 100);
    gl.uniform1f(u.uRainbow, opts.rainbow / 100);
    gl.uniform1f(u.uFade, opts.sideFade / 100);
    gl.uniform1f(u.uFadeY, opts.edgeFade / 100);
    gl.uniform1f(u.uTime, time / 1000);
    gl.uniform1f(u.uWobble, (reducedMotion ? 0 : opts.wobble) / 100);
    gl.uniform1f(u.uEdge, m.edgeSpan * dpr);
    gl.uniform1f(u.uStart, clamp(opts.sharp / 100, 0, 0.95));
    gl.uniform1i(u.uTex, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  const advance = (time) => {
    const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0;
    lastTime = time;
    const ease = 1 - Math.exp(-dt * 2.5);
    const { step } = getMetrics();
    const activeSpeed = reducedMotion ? 0 : opts.speed;
    let moved = false;

    for (let r = 0; r < rowCount; r += 1) {
      if (drag.active && drag.rows.indexOf(r) >= 0) continue;
      const sign = opts.directions[r] === 'rtl' ? 1 : -1;
      const paused = opts.hoverPause && hovered;
      const target = paused ? 0 : (sign * activeSpeed) / Math.max(1, step);
      vel[r] += (target - vel[r]) * ease;
      if (Math.abs(vel[r]) > 0.00001) {
        pos[r] += vel[r] * dt;
        moved = true;
      }
    }
    return moved || drag.active;
  };

  const loop = (time) => {
    if (!alive || !isInView) {
      rafId = 0;
      return;
    }
    const moved = advance(time);
    const wobbleActive = !reducedMotion && opts.wobble > 0;
    if (moved || dirty || wobbleActive) {
      if (draw(time)) dirty = false;
    }
    rafId = requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (!alive || rafId || !isInView) return;
    lastTime = 0;
    rafId = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  // Initialize WebGL or flat fallback
  glState = initGL(canvasEl);
  glOk = Boolean(glState);

  const readSize = () => {
    const r = rootEl.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      size = { w: r.width, h: r.height };
      applyPanelBox(backdropBlurEl, size.w);
      applyPanelBox(backdropSolidEl, size.w);
      const { safeRatio } = getMetrics();
      if (glOk) {
        rebuildAtlas(safeRatio);
      } else {
        buildFlatFallback();
      }
      dirty = true;
    }
  };

  readSize();
  if (!glOk) {
    buildFlatFallback();
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(readSize) : null;
  ro?.observe(rootEl);

  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          ([entry]) => {
            isInView = entry.isIntersecting;
            if (isInView) {
              dirty = true;
              startLoop();
            } else {
              stopLoop();
            }
          },
          { threshold: 0.04 }
        )
      : null;
  io?.observe(rootEl);

  startLoop();

  // Drag / swipe handlers
  const rowAt = (clientY) => {
    const rect = rootEl.getBoundingClientRect();
    const y = clientY - rect.top - rect.height / 2;
    const { pitch } = getMetrics();
    const rr = Math.floor(y / pitch + rowCount / 2);
    return opts.repeatRows ? mod(rr, rowCount) : clamp(rr, 0, rowCount - 1);
  };

  const cleanups = [
    onReducedMotionChange((nextReduced) => {
      reducedMotion = nextReduced;
      dirty = true;
    }),
    on(canvasEl, 'webglcontextlost', (e) => {
      e.preventDefault();
      glState = null;
      glOk = false;
      buildFlatFallback();
    }),
    on(rootEl, 'mouseenter', () => {
      hovered = true;
    }),
    on(rootEl, 'mouseleave', () => {
      hovered = false;
    }),
    on(rootEl, 'pointerdown', (e) => {
      if (!opts.draggable || e.button !== 0) return;
      if (e.target instanceof Element && e.target.closest('a,button,input,textarea,select')) return;
      const picked =
        opts.dragMode === 'all'
          ? Array.from({ length: rowCount }, (_, i) => i)
          : [rowAt(e.clientY)];
      drag.active = true;
      drag.rows = picked;
      drag.x = e.clientX;
      drag.starts = pos.slice();
      drag.lastX = e.clientX;
      drag.lastT = performance.now();
      drag.v = 0;
      rootEl.style.cursor = 'grabbing';
      rootEl.setPointerCapture?.(e.pointerId);
    }),
    on(rootEl, 'pointermove', (e) => {
      if (!drag.active) return;
      const now = performance.now();
      const { step } = getMetrics();
      drag.v = drag.v * 0.4 + ((e.clientX - drag.lastX) / Math.max(1, now - drag.lastT)) * 0.6;
      drag.lastX = e.clientX;
      drag.lastT = now;
      drag.rows.forEach((r) => {
        pos[r] = drag.starts[r] - (e.clientX - drag.x) / step;
      });
      dirty = true;
    }),
    on(rootEl, 'keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const push = e.key === 'ArrowRight' ? 4 : -4;
      for (let r = 0; r < rowCount; r += 1) {
        vel[r] += push;
      }
      dirty = true;
    }),
  ];

  const onPointerEnd = () => {
    if (!drag.active) return;
    const { step } = getMetrics();
    const fling = clamp((-drag.v * 1000) / step, -25, 25);
    const stale = performance.now() - drag.lastT > 80;
    drag.rows.forEach((r) => {
      vel[r] = stale ? 0 : fling;
    });
    drag.active = false;
    rootEl.style.cursor = opts.draggable ? 'grab' : 'default';
  };

  cleanups.push(on(rootEl, 'pointerup', onPointerEnd));
  cleanups.push(on(rootEl, 'pointercancel', onPointerEnd));

  return {
    el: rootEl,
    destroy: () => {
      alive = false;
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      cleanups.forEach((fn) => fn());
      if (glState) {
        freeGL(glState.gl, glState);
        glState = null;
      }
      rootEl.remove();
    },
  };
}
