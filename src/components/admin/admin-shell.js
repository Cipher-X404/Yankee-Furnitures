/**
 * Yankee Furniture — The Desk · Shell
 * The admin frame: two corner marks (brand + live Owerri status, and the
 * public-site door), the console-and-stage instrument in the middle, and
 * the activity strip at the foot. Corners, never bars — no sidebar, no top
 * bar.
 */

import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { ADMIN_VIEWS, setInventoryFilter, revokeDeskKey } from './admin-views.js';
import { createConsole } from './admin-console.js';
import { createActivityStrip } from './admin-activity.js';
import { advanceOrder, replyEnquiry, orderPieceName } from '@data/admin-data.js';
import { logout, goToLogin, roleCan } from './admin-auth.js';
import { arrowSVG } from './marks.js';

const OWERRI_TIME = new Intl.DateTimeFormat('en-NG', {
  timeZone: 'Africa/Lagos',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const OWERRI_DAY = new Intl.DateTimeFormat('en-NG', {
  timeZone: 'Africa/Lagos',
  weekday: 'short',
  day: '2-digit',
  month: 'short',
});

function owerriNow() {
  const parts = new Intl.DateTimeFormat('en-NG', {
    timeZone: 'Africa/Lagos',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  return { weekday: get('weekday'), hour: Number(get('hour')) };
}

function deskStatus() {
  const { weekday, hour } = owerriNow();
  const closedDay = weekday === 'Sun';
  const open = !closedDay && hour >= 9 && hour < 18;
  return open ? 'desk open' : 'desk closed';
}

export function mountAdminDesk(rootEl, session) {
  const role = session.role;

  rootEl.innerHTML = `
    <div class="yf-desk">
      <div class="yf-desk__corner yf-desk__corner--brand" data-reveal-corner>
        <p class="yf-desk__brand">Yankee <span>— The Desk</span></p>
        <p class="yf-desk__status">
          <span data-desk-date>${OWERRI_DAY.format(new Date())}</span>
          <span aria-hidden="true">·</span>
          <span data-desk-clock>${OWERRI_TIME.format(new Date())}</span>
          <span aria-hidden="true">·</span>
          <span data-desk-state>${deskStatus()}</span>
        </p>
      </div>

      <div class="yf-desk__corner yf-desk__corner--session" data-reveal-corner>
        <a class="yf-desk__public" href="${resolveRoute('/')}" data-barba-prevent="self">Public site ${arrowSVG({ className: 'yf-arrow' })}</a>
      </div>

      <div class="yf-desk__instrument">
        <section class="yf-desk__console" id="desk-console" data-reveal-corner></section>
        <main class="yf-desk__stage" id="desk-stage" aria-label="Overview — desk entry 01"></main>
      </div>

      <footer class="yf-desk__strip" id="desk-activity" data-reveal-corner></footer>
    </div>`;

  const clockEl = rootEl.querySelector('[data-desk-clock]');
  const dateEl = rootEl.querySelector('[data-desk-date]');
  const stateEl = rootEl.querySelector('[data-desk-state]');

  const clockId = window.setInterval(() => {
    const now = new Date();
    clockEl.textContent = OWERRI_TIME.format(now);
    dateEl.textContent = OWERRI_DAY.format(now);
    stateEl.textContent = deskStatus();
  }, 1000);

  const activity = createActivityStrip(rootEl.querySelector('#desk-activity'));

  const consoleApi = createConsole({
    consoleEl: rootEl.querySelector('#desk-console'),
    stageEl: rootEl.querySelector('#desk-stage'),
    views: ADMIN_VIEWS,
    session,
    onSignOut: handleSignOut,
    onAction(action, dataset, api) {
      // Every mutating action re-checks the permission it needs, so a role
      // without it cannot act even if it reaches the button.
      if (action === 'advance-order') {
        if (!roleCan(role, 'orders.advance')) {
          api.echo(`advance ${dataset.id}`, 'your role may not advance orders', true);
          return;
        }
        const order = advanceOrder(dataset.id);
        if (order) {
          api.prependActivity({
            subject: order.id,
            event: `${orderPieceName(order)} · now ${order.state.toLowerCase()}`,
            time: 'now',
          });
          api.echo(`advance ${order.id}`, `${orderPieceName(order)} is now ${order.state.toLowerCase()}`);
          api.rerender();
        }
        return;
      }

      if (action === 'reply-enquiry') {
        if (!roleCan(role, 'enquiries.reply')) {
          api.echo(`reply ${dataset.id}`, 'your role may not reply', true);
          return;
        }
        const enquiry = replyEnquiry(dataset.id);
        if (enquiry) {
          api.prependActivity({
            subject: enquiry.id,
            event: `Replied — ${enquiry.subject}`,
            time: 'now',
          });
          api.echo(`reply ${enquiry.id}`, 'marked replied');
          api.rerender();
        }
        return;
      }

      if (action === 'inventory-filter') {
        setInventoryFilter(dataset.filter || 'all');
        api.rerender();
        return;
      }

      if (action === 'revoke-key') {
        if (!roleCan(role, 'keys.manage')) {
          api.echo(`revoke ${dataset.id}`, 'your role may not manage keys', true);
          return;
        }
        const revoked = revokeDeskKey(dataset.id);
        api.echo(
          `revoke ${dataset.id}`,
          revoked ? 'key revoked on this device' : 'no such key here',
          !revoked
        );
        if (revoked) {
          api.prependActivity({
            subject: dataset.id,
            event: 'Key revoked on this device',
            time: 'now',
          });
          api.rerender();
        }
      }
    },
  });

  consoleApi.setActivityPrepend((record) => activity.prepend(record));

  function handleSignOut() {
    logout();
    goToLogin();
  }

  const signOutBtn = rootEl.querySelector('[data-desk-signout]');
  if (signOutBtn) signOutBtn.addEventListener('click', handleSignOut);

  // Entrance: corners settle, then the instrument.
  if (!prefersReducedMotion()) {
    gsap.fromTo(
      rootEl.querySelectorAll('[data-reveal-corner]'),
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }
    );
  }

  window.addEventListener('pagehide', () => {
    window.clearInterval(clockId);
    activity.destroy();
    consoleApi.destroy();
  }, { once: true });

  return { consoleApi, activity };
}
