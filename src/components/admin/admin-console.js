/**
 * Yankee Furniture — The Desk · Command Console
 * The taste skill's `console` move: a command panel beside the result it
 * produces, steps advancing on click. This panel is the desk's entire
 * navigation — a numbered index of ledger entries plus a command line —
 * so there is no sidebar and no top bar anywhere in the admin.
 *
 * Commands: overview · inventory · orders · enquiries · customers ·
 * settings · keys · help · sign out (aliases live on each view). Keys: `/`
 * or ⌘K focuses the line, 1–6 jump to an entry, Esc releases the line.
 *
 * The index only lists entries the keeper's role holds. That gate is
 * advisory — the browser is the only thing enforcing it — so the desk
 * states the limitation plainly rather than pretending otherwise.
 */

import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { findViewByCommand } from './admin-views.js';
import { roleCan } from './admin-auth.js';

const SIGN_OUT_COMMANDS = ['sign out', 'sign-out', 'logout', 'log out', 'exit'];

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function createConsole({ consoleEl, stageEl, views, session, onAction, onSignOut }) {
  const role = session?.role || 'Showroom';
  const allowedViews = views.filter((view) => roleCan(role, view.permission));

  let activeViewId = null;
  let destroyed = false;

  if (allowedViews.length === 0) {
    consoleEl.innerHTML = `
      <div class="yf-console" role="region" aria-label="Desk console">
        <header class="yf-console__head">
          <span class="yf-console__title">Console</span>
          <span class="yf-console__hint">no entries held</span>
        </header>
        <p class="yf-console__locked">
          Your role holds no desk entries. Ask the owner for a code with more.
        </p>
      </div>`;
    stageEl.innerHTML = `
      <section class="yf-ledger" aria-label="No access">
        <header class="yf-ledger__head">
          <p class="yf-ledger__kicker">Entry — The desk is closed</p>
          <h2 class="yf-ledger__title">Nothing <em>isn't yours to open.</em></h2>
        </header>
        <footer class="yf-ledger__footnotes">
          <p><sup>1</sup> Your role holds no ledger entries. The owner can issue a code that carries more.</p>
        </footer>
      </section>`;
    return { goTo: () => {}, echo: () => {}, setActivityPrepend: () => {}, destroy: () => {} };
  }

  consoleEl.innerHTML = `
    <div class="yf-console" role="region" aria-label="Desk console">
      <header class="yf-console__head">
        <span class="yf-console__title">Console</span>
        <span class="yf-console__hint">issue a command · <kbd>/</kbd> to write</span>
      </header>

      <form class="yf-console__line" data-console-form>
        <span class="yf-console__prompt" aria-hidden="true">›</span>
        <label class="visually-hidden" for="desk-command">Desk command</label>
        <input
          id="desk-command"
          type="text"
          name="command"
          placeholder="open inventory…"
          autocomplete="off"
          spellcheck="false"
          aria-describedby="desk-command-hint"
        />
        <span id="desk-command-hint" class="visually-hidden">Type a command such as orders, then press Enter. Press question mark for help.</span>
      </form>

      <ol class="yf-console__index" aria-label="Desk entries">
        ${allowedViews
          .map(
            (view) => `
          <li>
            <button
              type="button"
              class="yf-console__entry"
              data-view="${view.id}"
              aria-current="false"
            >
              <span class="yf-console__entry-index">${view.index}</span>
              <span class="yf-console__entry-label">${view.label}</span>
              <span class="yf-console__entry-summary">${view.summaryHTML ? view.summaryHTML() : view.summary()}</span>
              <span class="yf-console__entry-key" aria-hidden="true">${view.index.replace(/^0/, '')}</span>
            </button>
          </li>`
          )
          .join('')}
      </ol>

      <p class="yf-console__echo" data-console-echo aria-live="polite"></p>

      <footer class="yf-console__keeper">
        <p class="yf-console__keeper-name">
          ${escapeHtml(session?.name || 'Desk Keeper')}
          <span class="yf-console__keeper-role">${escapeHtml(role)}</span>
        </p>
        <button type="button" class="yf-console__signout" data-desk-signout>Sign out</button>
      </footer>
    </div>`;

  const form = consoleEl.querySelector('[data-console-form]');
  const input = consoleEl.querySelector('#desk-command');
  const echoEl = consoleEl.querySelector('[data-console-echo]');
  const entryButtons = Array.from(consoleEl.querySelectorAll('[data-view]'));

  /* ------------------------------ echo ------------------------------ */

  /**
   * @param {string} command
   * @param {string} output
   * @param {{isError?: boolean, html?: boolean}} [options]
   */
  function echo(command, output, options = {}) {
    const { isError = false, html = false } = options;
    echoEl.classList.toggle('is-error', isError);
    echoEl.replaceChildren();
    const cmd = document.createElement('span');
    cmd.className = 'yf-console__echo-cmd';
    cmd.textContent = `› ${command}`;
    const out = document.createElement('span');
    out.className = 'yf-console__echo-out';
    if (html) {
      out.innerHTML = output;
    } else {
      out.textContent = output;
    }
    echoEl.append(cmd, out);

    if (!prefersReducedMotion()) {
      gsap.fromTo(
        echoEl,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }

  /* --------------------------- view switch --------------------------- */

  function animateStageIn() {
    if (prefersReducedMotion()) return;
    const targets = stageEl.querySelectorAll('[data-reveal]');
    if (!targets.length) return;
    gsap.fromTo(
      targets,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.05, overwrite: 'auto', clearProps: 'transform' }
    );
  }

  function goTo(viewId, { via = 'index' } = {}) {
    const view = allowedViews.find((entry) => entry.id === viewId);
    if (!view) return;

    activeViewId = view.id;
    entryButtons.forEach((button) => {
      const isActive = button.dataset.view === view.id;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-current', String(isActive));
    });

    stageEl.innerHTML = view.render();
    stageEl.setAttribute('aria-label', `${view.label} — desk entry ${view.index}`);
    document.title = `The Desk — ${view.label} | Yankee Furnitures`;

    const api = { rerender: () => goTo(view.id, { via: 'rerender' }), echo, prependActivity: apiPrepend };
    if (typeof view.mount === 'function') view.mount(stageEl, api);

    animateStageIn();
    echo(`open ${view.command}`, view.summaryHTML ? view.summaryHTML() : view.summary(), {
      html: Boolean(view.summaryHTML),
    });
    if (via === 'index') input.blur();
  }

  /* ----------------------------- commands ----------------------------- */

  function runCommand(raw) {
    const command = String(raw || '').trim().toLowerCase();
    if (!command) return;

    if (SIGN_OUT_COMMANDS.includes(command)) {
      echo(command, 'closing the desk…');
      if (typeof onSignOut === 'function') onSignOut();
      return;
    }

    if (command === 'help' || command === '?') {
      echo(
        command,
        allowedViews.map((view) => view.command).join(' · ') + ' · help · sign out'
      );
      return;
    }

    const view = findViewByCommand(command);
    if (view && allowedViews.some((allowed) => allowed.id === view.id)) {
      goTo(view.id, { via: 'command' });
      return;
    }

    if (view) {
      echo(command, `your role holds no "${view.command}" entry`, true);
      return;
    }

    echo(command, 'unknown command — try "help" or 1–7', true);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runCommand(input.value);
    input.value = '';
    input.focus();
  });

  // Live-match: dim index entries that do not match the typed command.
  input.addEventListener('input', () => {
    const needle = input.value.trim().toLowerCase();
    entryButtons.forEach((button) => {
      const view = allowedViews.find((entry) => entry.id === button.dataset.view);
      const matches =
        !needle ||
        view.command.startsWith(needle) ||
        view.aliases.some((alias) => alias.startsWith(needle));
      button.classList.toggle('is-dimmed', !matches);
    });
  });

  entryButtons.forEach((button) => {
    button.addEventListener('click', () => goTo(button.dataset.view, { via: 'index' }));
  });

  /* ------------------------- stage actions ------------------------- */

  let apiPrepend = () => {};
  function setActivityPrepend(fn) {
    apiPrepend = fn;
  }

  stageEl.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-desk-action]');
    if (!trigger || destroyed) return;
    const api = {
      rerender: () => goTo(activeViewId, { via: 'rerender' }),
      echo,
      prependActivity: apiPrepend,
    };
    onAction(trigger.dataset.deskAction, trigger.dataset, api);
  });

  /* ----------------------------- keys ----------------------------- */

  function onKeyDown(event) {
    const typing = document.activeElement === input;
    const mod = event.metaKey || event.ctrlKey;

    if (mod && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      input.focus();
      input.select();
      return;
    }

    if (typing) {
      if (event.key === 'Escape') input.blur();
      return;
    }

    if (event.key === '/' || event.key === '?') {
      event.preventDefault();
      input.focus();
      if (event.key === '?') input.value = 'help';
      return;
    }

    const num = Number.parseInt(event.key, 10);
    if (num >= 1 && num <= allowedViews.length) {
      goTo(allowedViews[num - 1].id, { via: 'key' });
    }
  }

  document.addEventListener('keydown', onKeyDown);

  /* ------------------------------ start ------------------------------ */

  goTo(allowedViews[0].id, { via: 'init' });

  return {
    goTo,
    echo,
    setActivityPrepend,
    destroy() {
      destroyed = true;
      document.removeEventListener('keydown', onKeyDown);
    },
  };
}
