/**
 * Yankee Furniture — The Desk · Threshold (sign-in / open-a-key)
 * A split specimen: the form as a ruled entry page on one side, the desk's
 * live ledger figures beside a showroom photograph on the other. No centered
 * card, no generic auth box — the threshold the site's contact page already
 * speaks of, turned inward for staff.
 */

import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { inventoryCounts, openOrders, newEnquiries, bookedValue } from '@data/admin-data.js';
import { moneyHTML, arrowSVG } from './marks.js';
import { login, signup, goToDesk, DEMO_CREDENTIALS } from './admin-auth.js';

const COPY = {
  login: {
    kicker: 'The Threshold — staff entry',
    title: 'Enter <em>the desk.</em>',
    lede: 'Sign in with your desk key to open the day\u2019s ledger.',
    submit: 'Open the desk',
    switchLabel: 'No key yet?',
    switchCta: 'Open one',
    switchHref: '/admin/signup/',
    documentTitle: 'The Desk — Sign in | Yankee Furnitures',
  },
  signup: {
    kicker: 'The Threshold — new key',
    title: 'Open <em>a desk key.</em>',
    lede: 'One key per keeper. It signs you straight into the desk.',
    submit: 'Cut the key',
    switchLabel: 'Already keep a key?',
    switchCta: 'Sign in',
    switchHref: '/admin/login/',
    documentTitle: 'The Desk — Open a key | Yankee Furnitures',
  },
};

function specimenPanel(mode) {
  const counts = inventoryCounts();
  const demoKey =
    mode === 'login'
      ? `
      <div class="yf-auth__demokey">
        <p class="yf-auth__demokey-label">Demo key — for this preview</p>
        <p class="yf-auth__demokey-line"><span>email</span><code>${DEMO_CREDENTIALS.email}</code></p>
        <p class="yf-auth__demokey-line"><span>password</span><code>${DEMO_CREDENTIALS.password}</code></p>
      </div>`
      : '';

  return `
  <aside class="yf-auth__specimen" aria-label="The desk at a glance">
    <img
      class="yf-auth__specimen-img"
      src="/images/rooms/living-dark-lounge.webp"
      alt="Warm architectural lounge at dusk with dark timber joinery"
      loading="eager"
    />
    <div class="yf-auth__specimen-shade" aria-hidden="true"></div>
    <div class="yf-auth__specimen-body">
      <p class="yf-auth__specimen-kicker">The desk, at a glance</p>
      <dl class="yf-auth__specimen-figures">
        <div><dt>Booked</dt><dd>${moneyHTML(bookedValue())}</dd></div>
        <div><dt>On the bench</dt><dd>${counts.bench} pieces</dd></div>
        <div><dt>Open orders</dt><dd>${openOrders().length}</dd></div>
        <div><dt>New enquiries</dt><dd>${newEnquiries().length}</dd></div>
      </dl>
      <blockquote class="yf-auth__specimen-quote">
        “Built to be repaired, not replaced.”
      </blockquote>
      ${demoKey}
    </div>
  </aside>`;
}

function fieldsFor(mode) {
  const nameField =
    mode === 'signup'
      ? `
      <label class="yf-auth__field" data-reveal-field>
        <span class="yf-auth__field-label"><i>01</i> Full name</span>
        <input type="text" name="name" autocomplete="name" required minlength="2" placeholder="Adaeze Okonkwo" />
      </label>`
      : '';

  const roleField =
    mode === 'signup'
      ? `
      <label class="yf-auth__field yf-auth__field--select" data-reveal-field>
        <span class="yf-auth__field-label"><i>02</i> Keeper role</span>
        <select name="role">
          <option>Owner</option>
          <option selected>Workshop</option>
          <option>Showroom</option>
        </select>
      </label>`
      : '';

  const confirmField =
    mode === 'signup'
      ? `
      <label class="yf-auth__field" data-reveal-field>
        <span class="yf-auth__field-label"><i>05</i> Confirm the key</span>
        <input type="password" name="confirm" autocomplete="new-password" required placeholder="Once more, slowly" />
      </label>`
      : '';

  return `
    ${nameField}
    ${roleField}
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>${mode === 'signup' ? '03' : '01'}</i> Email</span>
      <input type="email" name="email" autocomplete="email" required placeholder="keeper@yankeefurnitures.ng" />
    </label>
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>${mode === 'signup' ? '04' : '02'}</i> Desk key (password)</span>
      <input type="password" name="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" required minlength="8" placeholder="At least 8 characters" />
    </label>
    ${confirmField}`;
}

export function mountAuthPage(rootEl, mode) {
  const copy = COPY[mode];
  document.title = copy.documentTitle;

  rootEl.innerHTML = `
    <div class="yf-auth">
      <div class="yf-auth__corner yf-auth__corner--brand" data-reveal-corner>
        <p class="yf-auth__brand">Yankee <span>— The Desk</span></p>
        <p class="yf-auth__brand-sub">Furnitures &amp; Design Ltd · Owerri</p>
      </div>
      <p class="yf-auth__corner yf-auth__corner--switch" data-reveal-corner>
        ${copy.switchLabel}
        <a href="${resolveRoute(copy.switchHref)}">${copy.switchCta} ${arrowSVG()}</a>
      </p>

      <div class="yf-auth__split">
        <section class="yf-auth__formside" aria-label="${mode === 'login' ? 'Sign in' : 'Open a desk key'}">
          <header class="yf-auth__head">
            <p class="yf-auth__kicker" data-reveal-field>${copy.kicker}</p>
            <h1 class="yf-auth__title" data-reveal-field>${copy.title}</h1>
            <p class="yf-auth__lede" data-reveal-field>${copy.lede}</p>
          </header>

          <form class="yf-auth__form" data-auth-form novalidate>
            ${fieldsFor(mode)}
            <p class="yf-auth__error" data-auth-error role="alert" hidden></p>
            <button type="submit" class="yf-auth__submit" data-reveal-field data-auth-submit>
              ${copy.submit} ${arrowSVG()}
            </button>
            <p class="yf-auth__fineprint" data-reveal-field>
              Staff only. Keys are kept on this device for the preview — a real
              sign-in service arrives with the backend.
            </p>
          </form>
        </section>

        ${specimenPanel(mode)}
      </div>
    </div>`;

  const form = rootEl.querySelector('[data-auth-form]');
  const errorEl = rootEl.querySelector('[data-auth-error]');
  const submitBtn = rootEl.querySelector('[data-auth-submit]');

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    if (!prefersReducedMotion()) {
      gsap.fromTo(errorEl, { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' });
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorEl.hidden = true;
    submitBtn.disabled = true;
    submitBtn.textContent = mode === 'login' ? 'Turning the key…' : 'Cutting the key…';

    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || ''),
      email: String(data.get('email') || ''),
      password: String(data.get('password') || ''),
      role: String(data.get('role') || 'Workshop'),
    };

    let result;
    if (mode === 'signup') {
      if (payload.password !== String(data.get('confirm') || '')) {
        showError('The two keys do not match. Cut them again.');
        submitBtn.disabled = false;
        submitBtn.textContent = copy.submit;
        return;
      }
      result = await signup(payload);
    } else {
      result = await login(payload);
    }

    if (!result.ok) {
      showError(result.error);
      submitBtn.disabled = false;
      submitBtn.textContent = copy.submit;
      return;
    }

    // The key turns: the threshold parts, then the desk opens.
    if (!prefersReducedMotion()) {
      await gsap.to(rootEl.querySelector('.yf-auth__split'), {
        opacity: 0,
        y: -14,
        duration: 0.55,
        ease: 'power3.in',
      });
    }
    goToDesk();
  });

  // Entrance: corners, then the entry page fields in order.
  if (!prefersReducedMotion()) {
    gsap.fromTo(
      rootEl.querySelectorAll('[data-reveal-corner]'),
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }
    );
    gsap.fromTo(
      rootEl.querySelectorAll('[data-reveal-field]'),
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, delay: 0.15, clearProps: 'transform' }
    );
    gsap.fromTo(
      rootEl.querySelector('.yf-auth__specimen-img'),
      { scale: 1.08 },
      { scale: 1, duration: 1.4, ease: 'power3.out', clearProps: 'transform' }
    );
  }
}
