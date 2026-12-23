/**
 * Yankee Furnitures & Design — typographic loading threshold.
 * Built with the site's native ES modules and CSS (Vite/Tailwind v4), keeping
 * the existing multi-page, framework-free architecture intact.
 */
import { SITE_CONFIG } from '@data/site-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import '@styles/preloader.css';

let initialized = false;

export function initPreloader(pageId) {
  const enabledPages = SITE_CONFIG.features.preloader;
  if (initialized || !Array.isArray(enabledPages) || !enabledPages.includes(pageId) || prefersReducedMotion()) return;
  initialized = true;

  const overlay = document.createElement('section');
  overlay.className = 'yankee-loader';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'Welcome to Yankee Furnitures and Design');
  overlay.innerHTML = `
    <div class="yankee-loader__grain" aria-hidden="true"></div>
    <div class="yankee-loader__top"><span>YANKEE FURNITURES &amp; DESIGN</span><span>OWERRI, NIGERIA</span></div>
    <div class="yankee-loader__composition">
      <p class="yankee-loader__greeting">A HOUSE OF THOUGHTFUL LIVING</p>
      <div class="yankee-loader__word" aria-label="Welcome to Yankee">
        <span class="yankee-loader__welcome">WELCOME TO</span>
        <div class="yankee-loader__word-text">YANKEE<span class="yankee-loader__period">.</span></div>
      </div>
      <div class="yankee-loader__seal" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="35"/><path d="M50 18v64M35 38h30M35 54h30M35 70h30"/></svg><span>Y<br>F</span></div>
      <p class="yankee-loader__story">Furniture with presence.<br>Rooms with warmth.</p>
      <div class="yankee-loader__rule"><span></span></div>
    </div>
    <div class="yankee-loader__bottom"><span>MADE WITH CARE IN NIGERIA</span><span class="yankee-loader__status">PREPARING THE HOUSE <b>00</b></span><span>EST. FOR LIVING WELL</span></div>`;
  document.body.append(overlay);
  document.documentElement.classList.add('yankee-loader-active');

  const count = overlay.querySelector('.yankee-loader__status b');
  const start = performance.now();
  const minimum = 1050;
  let raf;
  const tick = (now) => {
    const elapsed = now - start;
    const pct = Math.min(96, Math.floor((1 - Math.exp(-elapsed / 690)) * 100));
    count.textContent = String(pct).padStart(2, '0');
    if (elapsed < minimum) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    count.textContent = '100';
    overlay.querySelector('.yankee-loader__status').firstChild.textContent = 'THE HOUSE IS READY ';
    const remaining = Math.max(0, minimum - (performance.now() - start));
    window.setTimeout(() => {
      overlay.classList.add('is-leaving');
      window.setTimeout(() => {
        overlay.remove();
        document.documentElement.classList.remove('yankee-loader-active');
      }, 850);
    }, remaining);
  };

  // Wait for critical page assets when possible; the ceiling avoids blocking
  // the first visit on slow video or third-party requests.
  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish, { once: true });
  window.setTimeout(finish, 2600);
}
