/**
 * Yankee Furniture — The Desk · Threshold (sign-in / redeem a join code)
 * A split specimen: the form as a ruled entry page on one side, the desk's
 * live ledger figures beside a showroom photograph on the other. No centred
 * card, no generic auth box — the threshold the site's contact page already
 * speaks of, turned inward for staff.
 *
 * There is no open registration. A new keeper arrives with a join code the
 * owner issued; the code carries their role, so the person at the keyboard
 * never picks their own authority.
 */

import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { inventoryCounts, openOrders, newEnquiries, bookedValue } from '@data/admin-data.js';
import { moneyHTML, arrowSVG } from './marks.js';
import { login, signup, goToDesk, devCredentials } from './admin-auth.js';

const COPY = {
  login: {
    kicker: 'The Threshold — staff entry',
    title: 'Enter <em>the desk.</em>',
    lede: 'Sign in with your desk key to open the day’s ledger.',
    submit: 'Open the desk',
    switchLabel: 'Issued a join code?',
    switchCta: 'Redeem it',
    switchHref: '/admin/signup/',
    documentTitle: 'The Desk — Sign in | Yankee Furnitures',
  },
  signup: {
    kicker: 'The Threshold — join the desk',
    title: 'Redeem <em>a join code.</em>',
    lede: 'The owner issues one code per keeper. It carries your role.',
    submit: 'Redeem the code',
    switchLabel: 'Already keep a key?',
    switchCta: 'Sign in',
    switchHref: '/admin/login/',
    documentTitle: 'The Desk — Redeem a join code | Yankee Furnitures',
  },
};

/**
 * The standing note on every threshold page: what this is, honestly.
 */
const NOTICE = `This desk is a front-end build with no house server behind it yet.
Keys are held on this device, and every check here is advisory — the real
guard is the server that comes next.`;

function specimenPanel(mode) {
  const counts = inventoryCounts();

  // The demo credentials exist only in a development build; the bundler
  // drops this block entirely from production output.
  const dev = import.meta.env.DEV ? devCredentials() : null;
  const demoKey =
    mode === 'login' && dev
      ? `
      <div class="yf-auth__demokey">
        <p class="yf-auth__demokey-label">Demo key — development build only</p>
        <p class="yf-auth__demokey-line"><span>email</span><code>${dev.email}</code></p>
        <p class="yf-auth__demokey-line"><span>password</span><code>${dev.password}</code></p>
      </div>`
      : '';
  const demoCode =
    mode === 'signup' && import.meta.env.DEV
      ? `
      <div class="yf-auth__demokey">
        <p class="yf-auth__demokey-label">Demo join code — development build only</p>
        <p class="yf-auth__demokey-line"><span>code</span><code>DESK-DEMO-2026</code></p>
        <p class="yf-auth__demokey-line"><span>role</span><code>Owner</code></p>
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
      ${demoCode}
    </div>
  </aside>`;
}

function fieldsFor(mode) {
  if (mode === 'signup') {
    return `
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>01</i> Join code</span>
      <input type="text" name="inviteCode" required autocomplete="off" spellcheck="false" placeholder="DESK-XXXX-XXXX" />
    </label>
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>02</i> Full name</span>
      <input type="text" name="name" autocomplete="name" required minlength="2" placeholder="Adaeze Okonkwo" />
    </label>
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>03</i> Email</span>
      <input type="email" name="email" autocomplete="email" required placeholder="keeper@yankeefurnitures.ng" />
    </label>
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>04</i> Desk key (password)</span>
      <input type="password" name="password" autocomplete="new-password" required minlength="8" placeholder="At least 8 characters" />
    </label>
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>05</i> Confirm the key</span>
      <input type="password" name="confirm" autocomplete="new-password" required placeholder="Once more, slowly" />
    </label>`;
  }

  return `
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>01</i> Email</span>
      <input type="email" name="email" autocomplete="email" required placeholder="keeper@yankeefurnitures.ng" />
    </label>
    <label class="yf-auth__field" data-reveal-field>
      <span class="yf-auth__field-label"><i>02</i> Desk key (password)</span>
      <input type="password" name="password" autocomplete="current-password" required minlength="8" placeholder="At least 8 characters" />
    </label>`;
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
        <section class="yf-auth__formside" aria-label="${mode === 'login' ? 'Sign in' : 'Redeem a join code'}">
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
          </form>

          <p class="yf-auth__notice" data-reveal-field>
            <span class="yf-auth__notice-label">Demonstration build</span>
            ${NOTICE.replace(/\n/g, ' ')}
          </p>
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
      inviteCode: String(data.get('inviteCode') || ''),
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
