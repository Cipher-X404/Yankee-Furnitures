/**
 * Yankee Furniture — WebGL Liquid Distortion Transition Engine
 *
 * Pure WebGL (GLSL) full-viewport displacement shader producing a continuous
 * liquid melt between pages:
 *   - Domain-warped multi-octave FBM flow field (organic silk/obsidian fluid)
 *   - Click-origin liquid wavefront (ripples out from the link you clicked)
 *   - Dual-texture displacement with chromatic refraction concentrated along
 *     the moving meniscus (zero split at rest)
 *   - Subtle liquid silver/chrome Fresnel sheen aligned with the brand palette
 *   - Safe same-origin viewport snapshot compositor (never taints WebGL, never
 *     blocks on external image loads or crashes on CORS)
 *   - Idle shader pre-warm so even the very first navigation has zero stutter
 *   - Zero CPU/GPU cost while idle (rAF stops completely when hidden)
 */

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uFromTex;
  uniform sampler2D uToTex;
  uniform vec2 uOrigin;
  uniform float uProgress;
  uniform float uPhase; // 0 = cover, 1 = hold, 2 = reveal
  uniform float uTime;
  uniform float uAspect;
  uniform vec3 uFromColor;
  uniform vec3 uToColor;
  uniform float uHasFromTex;
  uniform float uHasToTex;
  uniform float uRevealStart;
  uniform float uDir; // +1 forward, -1 history back/forward

  // Brand sheen tones (liquid silver & cool mercury chrome highlight)
  const vec3 SILVER   = vec3(0.725, 0.725, 0.769); // #b9b9c4
  const vec3 CHROME   = vec3(0.886, 0.902, 0.933); // #e2e6ee
  const vec3 OBSIDIAN = vec3(0.051, 0.051, 0.059); // #0d0d0f

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return value;
  }

  vec2 maxCornerDist(vec2 origin, float aspect) {
    float d0 = length((vec2(0.0, 0.0) - origin) * vec2(aspect, 1.0));
    float d1 = length((vec2(1.0, 0.0) - origin) * vec2(aspect, 1.0));
    float d2 = length((vec2(0.0, 1.0) - origin) * vec2(aspect, 1.0));
    float d3 = length((vec2(1.0, 1.0) - origin) * vec2(aspect, 1.0));
    return vec2(max(max(d0, d1), max(d2, d3)), 0.0);
  }

  // Softly clamped UV sampling to avoid hard border mirroring
  vec3 sampleSafe(sampler2D tex, vec2 uv, vec3 fallbackColor, float hasTex) {
    vec2 clamped = clamp(uv, 0.002, 0.998);
    vec3 texCol = texture2D(tex, clamped).rgb;
    return mix(fallbackColor, texCol, hasTex);
  }

  vec3 sampleChromatic(sampler2D tex, vec2 uv, vec2 dir, float amount, vec3 fallbackColor, float hasTex) {
    float r = sampleSafe(tex, uv + dir * amount, fallbackColor, hasTex).r;
    float g = sampleSafe(tex, uv, fallbackColor, hasTex).g;
    float b = sampleSafe(tex, uv - dir * amount, fallbackColor, hasTex).b;
    return vec3(r, g, b);
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
    vec2 aspectDelta = (uv - uOrigin) * vec2(uAspect, 1.0);
    float dist = length(aspectDelta);
    float maxDist = maxCornerDist(uOrigin, uAspect).x;

    // Domain-warped organic fluid field
    float t = uTime * 0.34;
    vec2 flowBase = p * 2.15 + vec2(0.0, -uDir * t * 0.42);
    vec2 q = vec2(
      fbm(flowBase + vec2(0.0, t * 0.28)),
      fbm(flowBase + vec2(5.2, 1.3) - vec2(t * 0.22, 0.0))
    );
    vec2 r = vec2(
      fbm(flowBase + 2.85 * q + vec2(1.7, 9.2) + vec2(0.0, t * 0.35)),
      fbm(flowBase + 2.85 * q + vec2(8.3, 2.8) - vec2(t * 0.31, t * 0.14))
    );

    vec2 fluidVec = (r - 0.5) * 2.0; // -1..1 organic curl
    float fluidRidge = clamp((r.x + r.y) * 0.5, 0.0, 1.0);
    float warp = fluidVec.x * 0.32 + fluidVec.y * 0.22;

    // Specular liquid silver sheen derived from domain warp variation
    float ridgeLight = smoothstep(0.40, 0.85, fluidRidge);
    float ridgeFine = smoothstep(0.56, 0.92, fbm(flowBase * 2.5 + r * 2.0));
    float silkBand = pow(sin(fluidRidge * 3.14159 * 2.0 + flowBase.y * 1.4) * 0.5 + 0.5, 3.0);
    vec3 moltenTint = mix(SILVER, CHROME, ridgeFine);

    // Unified molten mercury/silver state used at end of Cover, throughout Hold,
    // and start of Reveal so phase boundaries are mathematically identical.
    vec3 liquidPewter = mix(OBSIDIAN, vec3(0.165, 0.172, 0.196), 0.62);
    vec3 holdBase = mix(liquidPewter, mix(uFromColor, uToColor, 0.35) * 0.24 + liquidPewter * 0.76, 0.50);
    vec3 holdGhost = sampleSafe(uFromTex, uv + fluidVec * 0.14, uFromColor, uHasFromTex);
    vec3 holdColor = mix(holdGhost * 0.28, holdBase, 0.62)
      + moltenTint * (ridgeLight * 0.22 + ridgeFine * 0.16 + silkBand * 0.09);

    // Fine grain eliminates dark 8-bit gradient banding
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.020;

    // ---------- PHASE 0: COVER (live outgoing DOM melts into liquid) ----------
    if (uPhase < 0.5) {
      float pCov = clamp(uProgress, 0.0, 1.0);
      float eased = pCov * pCov * (3.0 - 2.0 * pCov);
      float wave = mix(-0.62, maxDist + 0.78, eased);
      float feather = mix(0.28, 0.42, sin(pCov * 3.14159));

      float rawMask = 1.0 - smoothstep(wave - feather, wave + 0.06, dist + warp);
      // Guarantee strict 0.0 at t=0 (zero pop) and strict 1.0 at t=1 (full cover)
      float alpha = mix(0.0, rawMask, smoothstep(0.0, 0.07, pCov));
      alpha = mix(alpha, 1.0, smoothstep(0.88, 1.0, pCov));

      // Leading meniscus glow where the outgoing page is actively liquefying
      float meniscus = exp(-pow((dist + warp - wave + feather * 0.42) / 0.17, 2.0));
      meniscus *= (1.0 - smoothstep(0.82, 1.0, pCov));

      // Liquid displacement pulls outgoing snapshot along the swirling curl
      float pullStrength = (0.042 + 0.095 * eased) * (0.45 + 0.85 * meniscus);
      vec2 dispDir = normalize(fluidVec + vec2(0.0001));
      vec2 uvFrom = uv + fluidVec * pullStrength;
      // Subtle luxury glass refraction (never glitchy 3D-glasses RGB split)
      float chroma = 0.0032 * (meniscus + 0.35 * sin(pCov * 3.14159));

      vec3 fromCol = sampleChromatic(uFromTex, uvFrom, dispDir, chroma, uFromColor, uHasFromTex);

      // Keep outgoing room/text visibly melting longer before resolving to molten silver
      vec3 color = mix(fromCol, holdColor, smoothstep(0.28, 0.96, eased));
      color += moltenTint * meniscus * 0.30;
      color += grain;

      gl_FragColor = vec4(color, alpha);
      return;
    }

    // ---------- PHASE 1: HOLD (living flowing liquid while DOM swaps) ----------
    if (uPhase < 1.5) {
      gl_FragColor = vec4(holdColor + grain, 1.0);
      return;
    }

    // ---------- PHASE 2: REVEAL (molten liquid unwinds into incoming page) ----------
    float pRev = clamp(uProgress, 0.0, 1.0);
    // Smooth cubic ease-out for settling into crisp clarity
    float settle = 1.0 - pow(1.0 - pRev, 3.0);
    float midBell = sin(pRev * 3.14159);

    // Opposite directional sweep across viewport for a continuous fluid current
    float revealRadius = mix(-0.48, maxDist + 0.86, smoothstep(uRevealStart, 1.0, pRev));
    float revDist = length((uv - (1.0 - uOrigin)) * vec2(uAspect, 1.0));
    float revWarp = fluidVec.x * 0.28 - fluidVec.y * 0.22;
    float revMask = smoothstep(revealRadius - 0.42, revealRadius + 0.08, revDist + revWarp);

    // Guarantee crisp 1.0 opacity at start of reveal and 0.0 at completion
    float alpha = mix(1.0, revMask, smoothstep(uRevealStart, uRevealStart + 0.18, pRev));
    alpha *= (1.0 - smoothstep(0.90, 1.0, pRev));

    // Leading meniscus shimmer on the receding edge (0 at pRev = 0.0)
    float edgeRing = exp(-pow((revDist + revWarp - revealRadius + 0.16) / 0.18, 2.0));
    edgeRing *= smoothstep(uRevealStart * 0.7, uRevealStart + 0.15, pRev);
    edgeRing *= (1.0 - smoothstep(0.84, 1.0, pRev));

    // Incoming texture unwinds smoothly from liquid swirl to razor-sharp clarity
    vec2 dispDir = normalize(fluidVec + vec2(0.0001));
    float toDisp = (1.0 - settle) * 0.125;
    float chroma = 0.0038 * (midBell * (1.0 - smoothstep(0.66, 1.0, pRev)) + edgeRing * 0.45);
    vec3 toCol = sampleChromatic(uToTex, uv - fluidVec * toDisp, dispDir, chroma, uToColor, uHasToTex);

    // Starts pixel-identical to holdColor at pRev = 0.0, melts smoothly into incoming page
    vec3 liquidMix = mix(holdColor, toCol, smoothstep(0.04, 0.62, settle));

    // Subtle silver specular sheen along the unwinding meniscus
    float sheenDecay = 1.0 - smoothstep(0.55, 0.96, pRev);
    vec3 color = liquidMix + moltenTint * (edgeRing * 0.32 + ridgeFine * 0.075 * sheenDecay * smoothstep(0.0, 0.15, pRev));
    color += grain;

    gl_FragColor = vec4(color, alpha);
  }
`;

// ── State ────────────────────────────────────────────────────────────────────

let canvasEl = null;
let gl = null;
let program = null;
let positionBuffer = null;
let uniforms = {};
let fromTexture = null;
let toTexture = null;
let webglSupported = null;
let contextLost = false;
let initialized = false;

let rafId = null;
let currentMode = 'idle'; // 'idle' | 'cover' | 'hold' | 'reveal'
let animStartTime = 0;
let animDuration = 600;
let globalTimeStart = 0;
let activeToken = 0;

let originX = 0.5;
let originY = 0.35;
let flowDirection = 1;
let fromColor = [0.051, 0.051, 0.059];
let toColor = [0.051, 0.051, 0.059];
let hasFromTex = 0;
let hasToTex = 0;
let currentProgress = 0;

let activeResolve = null;

// Reuse one offscreen canvas for fast same-origin viewport snapshots
let snapshotCanvas = null;
let snapshotCtx = null;

// ── Color & Origin Helpers ───────────────────────────────────────────────────

function parseCssColorToRgb(colorStr, fallback = [0.051, 0.051, 0.059]) {
  if (!colorStr || typeof colorStr !== 'string') return fallback;
  const trimmed = colorStr.trim();
  if (!trimmed || trimmed === 'transparent') return fallback;

  const rgbaMatch = trimmed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)/i);
  if (rgbaMatch) {
    const a = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1;
    if (a <= 0.05) return fallback;
    return [
      Math.min(1, Math.max(0, parseFloat(rgbaMatch[1]) / 255)),
      Math.min(1, Math.max(0, parseFloat(rgbaMatch[2]) / 255)),
      Math.min(1, Math.max(0, parseFloat(rgbaMatch[3]) / 255)),
    ];
  }

  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex.split('').map((c) => c + c).join('');
    }
    return [
      parseInt(hex.slice(0, 2), 16) / 255,
      parseInt(hex.slice(2, 4), 16) / 255,
      parseInt(hex.slice(4, 6), 16) / 255,
    ];
  }

  return fallback;
}

function getEffectiveBackgroundColor(el) {
  const candidates = [el, document.body, document.documentElement].filter(Boolean);
  for (const node of candidates) {
    try {
      const style = window.getComputedStyle(node);
      const bg = style.backgroundColor;
      if (bg && bg !== 'transparent' && !/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/i.test(bg)) {
        return parseCssColorToRgb(bg);
      }
    } catch {
      /* ignore */
    }
  }
  return [0.051, 0.051, 0.059];
}

function isSameOriginUrl(url) {
  if (!url) return false;
  if (url.startsWith('data:') || url.startsWith('blob:')) return true;
  try {
    const resolved = new URL(url, window.location.href);
    return resolved.origin === window.location.origin;
  } catch {
    return false;
  }
}

export function setTransitionOrigin(clientX, clientY) {
  const w = Math.max(1, window.innerWidth || 1);
  const h = Math.max(1, window.innerHeight || 1);
  originX = Math.min(1, Math.max(0, clientX / w));
  originY = Math.min(1, Math.max(0, 1 - clientY / h));
}

export function resetTransitionOrigin(isHistory = false) {
  originX = 0.5;
  originY = isHistory ? 0.72 : 0.28;
  flowDirection = isHistory ? -1 : 1;
}

export function setTransitionDirection(dir) {
  flowDirection = dir < 0 ? -1 : 1;
}

// ── Fast Same-Origin Viewport Snapshot Compositor ────────────────────────────

function drawImageCover(ctx, img, dx, dy, dw, dh, fit = 'cover') {
  const iw = img.naturalWidth || img.videoWidth || 0;
  const ih = img.naturalHeight || img.videoHeight || 0;
  if (!iw || !ih || dw <= 0 || dh <= 0) return;

  const imgRatio = iw / ih;
  const boxRatio = dw / dh;

  if (fit === 'contain') {
    let rw = dw;
    let rh = dh;
    if (imgRatio > boxRatio) {
      rh = dw / imgRatio;
    } else {
      rw = dh * imgRatio;
    }
    ctx.drawImage(img, dx + (dw - rw) / 2, dy + (dh - rh) / 2, rw, rh);
    return;
  }

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / boxRatio;
    sy = (ih - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Draws a lightweight, CORS-safe approximation of the currently visible
 * viewport (background color, visible local images/video frames, subtle
 * scrims, and large display headings) into a low-res offscreen 2D canvas
 * suitable for GPU liquid displacement texturing.
 *
 * Intentionally capped at 0.5x viewport scale (max 768px wide) so capture
 * finishes in ~6-15ms with zero main-thread jank and looks organically soft
 * when displaced in GLSL.
 */
function captureViewportCanvas(scopeEl) {
  const vw = Math.max(1, window.innerWidth || 1);
  const vh = Math.max(1, window.innerHeight || 1);
  const scale = Math.min(0.5, 768 / vw);
  const cw = Math.max(64, Math.round(vw * scale));
  const ch = Math.max(64, Math.round(vh * scale));

  if (!snapshotCanvas) {
    snapshotCanvas = document.createElement('canvas');
  }
  if (snapshotCanvas.width !== cw || snapshotCanvas.height !== ch) {
    snapshotCanvas.width = cw;
    snapshotCanvas.height = ch;
  }
  snapshotCtx = snapshotCanvas.getContext('2d', { alpha: false });
  if (!snapshotCtx) return { canvas: null, bgColor: getEffectiveBackgroundColor(scopeEl), hasContent: false };

  const ctx = snapshotCtx;
  const bgColor = getEffectiveBackgroundColor(scopeEl);
  const [r, g, b] = bgColor.map((c) => Math.round(c * 255));
  ctx.save();
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillRect(0, 0, cw, ch);

  const root = scopeEl && scopeEl.isConnected ? scopeEl : document.body;
  let hasContent = false;

  try {
    // 0. Large architectural background bands only (skip buttons/links so blank
    //    pill/bar rectangles never float without their inner typography)
    const surfaces = root.querySelectorAll('section, article, aside');
    let drawnBlocks = 0;
    for (let i = 0; i < surfaces.length && drawnBlocks < 12; i++) {
      const el = surfaces[i];
      const rect = el.getBoundingClientRect();
      if (rect.width < vw * 0.35 || rect.height < 120) continue;
      if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) continue;
      const style = window.getComputedStyle(el);
      const bg = style.backgroundColor;
      if (!bg || bg === 'transparent' || /^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/i.test(bg)) continue;
      const opacity = parseFloat(style.opacity);
      if (style.visibility === 'hidden' || style.display === 'none' || opacity <= 0.12) continue;

      ctx.save();
      ctx.globalAlpha = Math.min(0.95, opacity);
      ctx.fillStyle = bg;
      ctx.fillRect(rect.left * scale, rect.top * scale, rect.width * scale, rect.height * scale);
      ctx.restore();
      drawnBlocks += 1;
      hasContent = true;
    }

    // 1. Visible same-origin images (hero posters, room photographs, artworks)
    const images = root.querySelectorAll('img');
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      if (!img.complete || img.naturalWidth <= 0) continue;
      const src = img.currentSrc || img.src || '';
      const rect = img.getBoundingClientRect();
      if (rect.width < 24 || rect.height < 24) continue;
      if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) continue;

      const style = window.getComputedStyle(img);
      const opacity = parseFloat(style.opacity);
      if (style.visibility === 'hidden' || style.display === 'none' || opacity <= 0.04) continue;

      const dx = rect.left * scale;
      const dy = rect.top * scale;
      const dw = rect.width * scale;
      const dh = rect.height * scale;

      if (isSameOriginUrl(src)) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, opacity);
        try {
          drawImageCover(ctx, img, dx, dy, dw, dh, style.objectFit === 'contain' ? 'contain' : 'cover');
          hasContent = true;
        } catch {
          /* ignore individual image draw failures */
        }
        ctx.restore();
      } else {
        // Cross-origin image: draw a soft tonal placeholder matching page accent so canvas never taints
        ctx.save();
        ctx.globalAlpha = Math.min(0.45, opacity * 0.45);
        const grad = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
        grad.addColorStop(0, '#2b2d34');
        grad.addColorStop(0.5, '#181a20');
        grad.addColorStop(1, '#3b3f4a');
        ctx.fillStyle = grad;
        ctx.fillRect(dx, dy, dw, dh);
        ctx.restore();
        hasContent = true;
      }
    }

    // 2. Visible same-origin videos (draw active frame if ready)
    const videos = root.querySelectorAll('video');
    for (let i = 0; i < videos.length; i++) {
      const video = videos[i];
      if (video.readyState < 2 || video.videoWidth <= 0) continue;
      const src = video.currentSrc || video.src || '';
      if (!isSameOriginUrl(src)) continue;
      const rect = video.getBoundingClientRect();
      if (rect.width < 32 || rect.height < 32) continue;
      if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) continue;
      try {
        drawImageCover(ctx, video, rect.left * scale, rect.top * scale, rect.width * scale, rect.height * scale, 'cover');
        hasContent = true;
      } catch {
        /* ignore */
      }
    }

    // 3. Soft directional depth wash for high-contrast display typography legibility
    if (hasContent) {
      ctx.save();
      const vignette = ctx.createRadialGradient(cw * 0.5, ch * 0.45, cw * 0.1, cw * 0.5, ch * 0.5, cw * 0.72);
      vignette.addColorStop(0, 'rgba(13, 13, 15, 0.08)');
      vignette.addColorStop(1, 'rgba(13, 13, 15, 0.42)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    }

    // 4. Prominent display headings (h1, h2) for unmistakable liquid text melt
    const headings = root.querySelectorAll('h1, h2');
    let drawnHeadings = 0;
    for (let i = 0; i < headings.length && drawnHeadings < 6; i++) {
      const el = headings[i];
      const text = (el.textContent || '').trim().replace(/\s+/g, ' ');
      if (!text || text.length > 80) continue;
      const rect = el.getBoundingClientRect();
      if (rect.height < 18 || rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) continue;
      const style = window.getComputedStyle(el);
      const opacity = parseFloat(style.opacity);
      if (style.visibility === 'hidden' || style.display === 'none' || opacity <= 0.08) continue;
      const fontSize = Math.max(10, parseFloat(style.fontSize) * scale);
      if (fontSize < 8) continue;

      ctx.save();
      ctx.globalAlpha = Math.min(0.88, opacity * 0.88);
      ctx.fillStyle = style.color || '#f7f3ee';
      ctx.font = `${style.fontWeight || '400'} ${fontSize.toFixed(1)}px ${style.fontFamily || 'serif'}`;
      ctx.textBaseline = 'top';
      const maxW = Math.max(20, rect.width * scale);
      const displayText = text.length > 42 ? text.slice(0, 40) : text;
      const align = style.textAlign === 'center' ? 'center' : style.textAlign === 'right' ? 'right' : 'left';
      ctx.textAlign = align;
      const tx = align === 'center'
        ? (rect.left + rect.width / 2) * scale
        : align === 'right'
          ? (rect.right) * scale
          : rect.left * scale;
      ctx.fillText(displayText, tx, rect.top * scale, maxW);
      ctx.restore();
      drawnHeadings += 1;
      hasContent = true;
    }
  } catch {
    /* Snapshot is strictly progressive enhancement */
  }

  ctx.restore();
  return { canvas: snapshotCanvas, bgColor, hasContent };
}

// ── WebGL Setup ──────────────────────────────────────────────────────────────

function compileShader(context, type, source) {
  const shader = context.createShader(type);
  if (!shader) return null;
  context.shaderSource(shader, source);
  context.compileShader(shader);
  if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
    console.warn('[liquid-distortion] shader compile failed:', context.getShaderInfoLog(shader));
    context.deleteShader(shader);
    return null;
  }
  return shader;
}

function createSolidTexture(context, rgb = [0.051, 0.051, 0.059]) {
  const tex = context.createTexture();
  context.bindTexture(context.TEXTURE_2D, tex);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
  const pixel = new Uint8Array([
    Math.round(rgb[0] * 255),
    Math.round(rgb[1] * 255),
    Math.round(rgb[2] * 255),
    255,
  ]);
  context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, 1, 1, 0, context.RGBA, context.UNSIGNED_BYTE, pixel);
  return tex;
}

function uploadTexture(tex, sourceCanvas, fallbackColor) {
  if (!gl || !tex) return false;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  if (sourceCanvas) {
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return true;
    } catch (error) {
      console.warn('[liquid-distortion] texture upload fallback:', error?.message || error);
    }
  }
  const pixel = new Uint8Array([
    Math.round(fallbackColor[0] * 255),
    Math.round(fallbackColor[1] * 255),
    Math.round(fallbackColor[2] * 255),
    255,
  ]);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  return false;
}

function ensureCanvasElement() {
  if (canvasEl && canvasEl.isConnected) return canvasEl;
  const el = document.createElement('canvas');
  el.className = 'yf-liquid';
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('data-component', 'liquid-transition');
  el.hidden = true;
  document.body.appendChild(el);
  canvasEl = el;
  return el;
}

function resizeCanvas() {
  if (!canvasEl || !gl) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const vw = Math.max(1, window.innerWidth || 1);
  const vh = Math.max(1, window.innerHeight || 1);
  const targetW = Math.round(vw * dpr);
  const targetH = Math.round(vh * dpr);

  if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
    canvasEl.width = targetW;
    canvasEl.height = targetH;
  }
  gl.viewport(0, 0, canvasEl.width, canvasEl.height);
}

export function isWebGLAvailable() {
  if (contextLost) return false;
  if (webglSupported !== null) return webglSupported;
  try {
    const test = document.createElement('canvas');
    const ctx = test.getContext('webgl2') || test.getContext('webgl') || test.getContext('experimental-webgl');
    webglSupported = Boolean(ctx);
  } catch {
    webglSupported = false;
  }
  return webglSupported;
}

export function initLiquidRenderer() {
  if (initialized && gl && !contextLost) return true;
  if (typeof window === 'undefined' || !isWebGLAvailable()) return false;

  const canvas = ensureCanvasElement();
  const contextOptions = {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  };

  gl = canvas.getContext('webgl2', contextOptions)
    || canvas.getContext('webgl', contextOptions)
    || canvas.getContext('experimental-webgl', contextOptions);

  if (!gl) {
    webglSupported = false;
    return false;
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    webglSupported = false;
    return false;
  }

  program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('[liquid-distortion] program link failed:', gl.getProgramInfoLog(program));
    webglSupported = false;
    return false;
  }

  gl.deleteShader(vs);
  gl.deleteShader(fs);
  gl.useProgram(program);

  positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  uniforms = {
    uFromTex: gl.getUniformLocation(program, 'uFromTex'),
    uToTex: gl.getUniformLocation(program, 'uToTex'),
    uOrigin: gl.getUniformLocation(program, 'uOrigin'),
    uProgress: gl.getUniformLocation(program, 'uProgress'),
    uPhase: gl.getUniformLocation(program, 'uPhase'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uAspect: gl.getUniformLocation(program, 'uAspect'),
    uFromColor: gl.getUniformLocation(program, 'uFromColor'),
    uToColor: gl.getUniformLocation(program, 'uToColor'),
    uHasFromTex: gl.getUniformLocation(program, 'uHasFromTex'),
    uHasToTex: gl.getUniformLocation(program, 'uHasToTex'),
    uRevealStart: gl.getUniformLocation(program, 'uRevealStart'),
    uDir: gl.getUniformLocation(program, 'uDir'),
  };

  fromTexture = createSolidTexture(gl, fromColor);
  toTexture = createSolidTexture(gl, toColor);

  gl.uniform1i(uniforms.uFromTex, 0);
  gl.uniform1i(uniforms.uToTex, 1);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  resizeCanvas();

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    stopLoop();
  });

  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    initialized = false;
    initLiquidRenderer();
  });

  window.addEventListener('resize', resizeCanvas, { passive: true });
  globalTimeStart = performance.now();
  initialized = true;
  return true;
}

// ── Render Loop ──────────────────────────────────────────────────────────────

function drawFrame(now) {
  if (!gl || !program || contextLost) return;

  resizeCanvas();

  const elapsedSec = (now - globalTimeStart) * 0.001;
  const aspect = Math.max(0.25, (canvasEl.width || 1) / Math.max(1, canvasEl.height || 1));

  let phaseNum = 0;
  let progress = currentProgress;

  if (currentMode === 'cover') {
    phaseNum = 0;
    progress = Math.min(1, Math.max(0, (now - animStartTime) / Math.max(1, animDuration)));
    currentProgress = progress;
  } else if (currentMode === 'hold') {
    phaseNum = 1;
    progress = 1;
  } else if (currentMode === 'reveal') {
    phaseNum = 2;
    progress = Math.min(1, Math.max(0, (now - animStartTime) / Math.max(1, animDuration)));
    currentProgress = progress;
  }

  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, fromTexture);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, toTexture);

  gl.uniform2f(uniforms.uOrigin, originX, originY);
  gl.uniform1f(uniforms.uProgress, progress);
  gl.uniform1f(uniforms.uPhase, phaseNum);
  gl.uniform1f(uniforms.uTime, elapsedSec);
  gl.uniform1f(uniforms.uAspect, aspect);
  gl.uniform3f(uniforms.uFromColor, fromColor[0], fromColor[1], fromColor[2]);
  gl.uniform3f(uniforms.uToColor, toColor[0], toColor[1], toColor[2]);
  gl.uniform1f(uniforms.uHasFromTex, hasFromTex);
  gl.uniform1f(uniforms.uHasToTex, hasToTex);
  gl.uniform1f(uniforms.uRevealStart, 0.34);
  gl.uniform1f(uniforms.uDir, flowDirection);

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function startLoop() {
  if (rafId !== null) return;
  const tick = (now) => {
    if (currentMode === 'idle' || contextLost) {
      rafId = null;
      return;
    }

    drawFrame(now);

    if (currentMode === 'cover' && currentProgress >= 1) {
      // Transition seamlessly into the living molten hold phase while Barba swaps DOM
      currentMode = 'hold';
      const resolve = activeResolve;
      activeResolve = null;
      resolve?.();
    } else if (currentMode === 'reveal' && currentProgress >= 1) {
      currentMode = 'idle';
      hideCanvas();
      const resolve = activeResolve;
      activeResolve = null;
      rafId = null;
      resolve?.();
      return;
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

function showCanvas() {
  const canvas = ensureCanvasElement();
  canvas.hidden = false;
  canvas.style.pointerEvents = 'auto';
  canvas.classList.add('is-active');
}

function hideCanvas() {
  if (!canvasEl) return;
  canvasEl.classList.remove('is-active');
  canvasEl.style.pointerEvents = 'none';
  canvasEl.hidden = true;
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Captures the outgoing page snapshot into the WebGL `uFromTex` texture.
 * Safe and non-blocking (~6-15ms on same-origin assets).
 * @param {Element | null} scopeEl
 */
export function captureOutgoing(scopeEl) {
  if (!initLiquidRenderer()) return false;
  const snap = captureViewportCanvas(scopeEl);
  fromColor = snap.bgColor;
  const uploaded = uploadTexture(fromTexture, snap.canvas, fromColor);
  hasFromTex = uploaded && snap.hasContent ? 1 : 0;
  return true;
}

/**
 * Captures the incoming page snapshot into the WebGL `uToTex` texture.
 * @param {Element | null} scopeEl
 */
export function captureIncoming(scopeEl) {
  if (!gl || contextLost) return false;
  const snap = captureViewportCanvas(scopeEl);
  toColor = snap.bgColor;
  const uploaded = uploadTexture(toTexture, snap.canvas, toColor);
  hasToTex = uploaded && snap.hasContent ? 1 : 0;
  return true;
}

/**
 * Starts the WebGL liquid cover phase (outgoing DOM melts into living fluid).
 * Resolves when the viewport is fully covered; the shader then stays in a
 * smooth continuous 'hold' phase until runLiquidReveal() is called.
 * @param {{ duration?: number }} [options]
 * @returns {Promise<void>}
 */
export function runLiquidCover({ duration = 640 } = {}) {
  if (!initLiquidRenderer()) return Promise.reject(new Error('WebGL unavailable'));

  const token = ++activeToken;
  currentMode = 'cover';
  animDuration = duration;
  currentProgress = 0;
  animStartTime = performance.now();

  showCanvas();
  // Draw frame 0 immediately with alpha = 0 (zero pop guarantee)
  drawFrame(animStartTime);

  return new Promise((resolve) => {
    activeResolve = () => {
      if (token === activeToken) resolve();
      else resolve();
    };
    startLoop();
  });
}

/**
 * Starts the WebGL liquid reveal phase (molten fluid unwinds into incoming page).
 * Resolves when the canvas fades completely out and stops rAF.
 * @param {{ duration?: number }} [options]
 * @returns {Promise<void>}
 */
export function runLiquidReveal({ duration = 760 } = {}) {
  if (!gl || contextLost) return Promise.resolve();

  const token = ++activeToken;
  currentMode = 'reveal';
  animDuration = duration;
  currentProgress = 0;
  animStartTime = performance.now();

  showCanvas();

  return new Promise((resolve) => {
    activeResolve = () => {
      if (token === activeToken) resolve();
      else resolve();
    };
    startLoop();
  });
}

/**
 * Pre-compiles the shader during idle time so the first page click has zero hitch.
 */
export function warmLiquidShader() {
  if (typeof window === 'undefined') return;
  const warm = () => {
    if (initLiquidRenderer()) {
      currentMode = 'idle';
      hideCanvas();
      // Draw one invisible offscreen frame to force GPU program compilation now
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(warm, { timeout: 1800 });
  } else {
    window.setTimeout(warm, 600);
  }
}

/**
 * Immediately stops rendering, hides the canvas, and clears pending promises.
 */
export function resetLiquidRenderer() {
  activeToken += 1;
  currentMode = 'idle';
  currentProgress = 0;
  stopLoop();
  hideCanvas();
  const resolve = activeResolve;
  activeResolve = null;
  resolve?.();
}
