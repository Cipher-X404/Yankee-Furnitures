/**
 * Yankee Furniture — The Desk · Ledger Views
 * The "result" pages the console produces. Each view is a ruled ledger page:
 * figures with sources as footnotes, one row set large, aligned units —
 * the taste skill's `ledger` + `worked-meter-contents` moves, never a
 * generic card grid. Views render HTML strings; interactive bits report
 * through `data-desk-action` attributes handled by the console, or through
 * an optional `mount(stageEl, api)` hook.
 *
 * Every entry declares the permission it needs. The console hides entries
 * the keeper's role does not hold — advisory until a server enforces it,
 * but it keeps the desk honest about what each role can actually do.
 */

import { formatNaira } from '@utils/format.js';
import { moneyHTML, arrowSVG } from './marks.js';
import {
  INVENTORY,
  INVENTORY_STATES,
  inventoryByState,
  inventoryCounts,
  ORDERS,
  ORDER_STATES,
  orderPieceName,
  openOrders,
  bookedValue,
  ENQUIRIES,
  newEnquiries,
  CUSTOMERS,
  LEDGER,
} from '@data/admin-data.js';
import {
  getSettings,
  saveSettings,
  listKeys,
  revokeKey,
  ROLE_PERMISSIONS,
  PERMISSIONS,
  KNOWN_ROLES,
} from './admin-auth.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function stateChip(state) {
  const meta = INVENTORY_STATES[state] || { short: state };
  return `<span class="yf-ledger__chip" data-state="${escapeHtml(state)}">${escapeHtml(meta.short)}</span>`;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/* ------------------------------------------------------------------ */
/* 01 · Overview — the ledger, one row set large                       */
/* ------------------------------------------------------------------ */

function renderOverview() {
  const counts = inventoryCounts();
  const open = openOrders().length;
  const fresh = newEnquiries().length;
  const maxBar = Math.max(...LEDGER.enquiryWeek);
  const bars = LEDGER.enquiryWeek.map(
    (value, i) =>
      `<span class="yf-ledger__bar" style="--bar-h:${Math.round((value / maxBar) * 100)}%" title="${LEDGER.enquiryWeekLabels[i]} — ${value} enquiries"><i></i><em>${LEDGER.enquiryWeekLabels[i].slice(0, 2)}</em></span>`
  ).join('');

  return `
  <section class="yf-ledger" aria-label="Overview ledger">
    <header class="yf-ledger__head" data-reveal>
      <p class="yf-ledger__kicker">Entry 01 — The day's ledger</p>
      <h2 class="yf-ledger__title">Booked value, <em>December</em></h2>
    </header>

    <p class="yf-ledger__hero" data-reveal>
      <span class="yf-ledger__hero-figure">${moneyHTML(bookedValue())}</span>
      <span class="yf-ledger__hero-note">across ${ORDERS.length} orders, YF-1036 – YF-1042 <sup>1</sup></span>
    </p>

    <dl class="yf-ledger__rows">
      <div class="yf-ledger__row" data-reveal>
        <dt>Open orders</dt>
        <dd>${open} <span>awaiting the bench or the road</span></dd>
      </div>
      <div class="yf-ledger__row" data-reveal>
        <dt>Pieces on the bench</dt>
        <dd>${counts.bench} <span>being made in Owerri <sup>2</sup></span></dd>
      </div>
      <div class="yf-ledger__row" data-reveal>
        <dt>New enquiries</dt>
        <dd>${fresh} <span>unanswered at 09:00 <sup>3</sup></span></dd>
      </div>
      <div class="yf-ledger__row" data-reveal>
        <dt>Showroom visits, this week</dt>
        <dd>${LEDGER.showroomVisitsWeek} <span>through the door <sup>4</sup></span></dd>
      </div>
    </dl>

    <figure class="yf-ledger__figure" data-reveal>
      <figcaption>Enquiries, seven days</figcaption>
      <div class="yf-ledger__bars">${bars}</div>
    </figure>

    <footer class="yf-ledger__footnotes">
      ${LEDGER.footnotes.map((note, i) => `<p><sup>${i + 1}</sup> ${escapeHtml(note)}</p>`).join('')}
    </footer>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 02 · Inventory — part, size, material (worked-meter-contents)      */
/* ------------------------------------------------------------------ */

let inventoryFilter = 'all';

function renderInventory() {
  const counts = inventoryCounts();
  const filters = [
    { key: 'all', label: `All · ${INVENTORY.length}` },
    ...Object.entries(INVENTORY_STATES).map(([key, meta]) => ({
      key,
      label: `${meta.label} · ${counts[key]}`,
    })),
  ];
  const rows = (inventoryFilter === 'all' ? INVENTORY : inventoryByState(inventoryFilter))
    .map(
      (item) => `
      <tr data-reveal>
        <td class="yf-ledger__piece">
          <span class="yf-ledger__piece-name">${escapeHtml(item.name)}</span>
          <span class="yf-ledger__piece-sub">${escapeHtml(item.maker)}</span>
        </td>
        <td>${escapeHtml(item.material)}</td>
        <td class="yf-ledger__num">${escapeHtml(item.dimensions)}</td>
        <td class="yf-ledger__num">${moneyHTML(item.price)}</td>
        <td>${stateChip(item.state)}</td>
      </tr>`
    )
    .join('');

  return `
  <section class="yf-ledger" aria-label="Inventory">
    <header class="yf-ledger__head" data-reveal>
      <p class="yf-ledger__kicker">Entry 02 — The bench register</p>
      <h2 class="yf-ledger__title">Inventory, <em>part · size · material</em></h2>
    </header>

    <div class="yf-ledger__filters" role="group" aria-label="Filter inventory by state" data-reveal>
      ${filters
        .map(
          (filter) =>
            `<button type="button" class="yf-ledger__filter${filter.key === inventoryFilter ? ' is-active' : ''}" data-desk-action="inventory-filter" data-filter="${escapeHtml(filter.key)}" aria-pressed="${filter.key === inventoryFilter}">${escapeHtml(filter.label)}</button>`
        )
        .join('')}
    </div>

    <div class="yf-ledger__tablewrap" data-reveal>
      <table class="yf-ledger__table">
        <thead>
          <tr><th scope="col">Piece</th><th scope="col">Material</th><th scope="col">Size</th><th scope="col">Value</th><th scope="col">State</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>

    <footer class="yf-ledger__footnotes">
      <p><sup>1</sup> Register mirrors the public catalogue (pieces.js); states are desk-assigned.</p>
      <p><sup>2</sup> Made-to-order pieces carry a 5–7 week lead time.</p>
    </footer>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 03 · Orders                                                         */
/* ------------------------------------------------------------------ */

function renderOrders() {
  const rows = ORDERS.map((order) => {
    const last = order.state === ORDER_STATES[ORDER_STATES.length - 1];
    return `
    <tr data-reveal>
      <td class="yf-ledger__num">${escapeHtml(order.id)}</td>
      <td>${escapeHtml(order.client)}</td>
      <td>${escapeHtml(orderPieceName(order))}</td>
      <td class="yf-ledger__num">${moneyHTML(order.value)}</td>
      <td>${escapeHtml(order.placed)} · ${escapeHtml(order.channel)}</td>
      <td>
        <span class="yf-ledger__state">${escapeHtml(order.state)}</span>
        ${last ? '' : `<button type="button" class="yf-ledger__advance" data-desk-action="advance-order" data-id="${escapeHtml(order.id)}">Advance ${arrowSVG()}</button>`}
      </td>
    </tr>`;
  }).join('');

  return `
  <section class="yf-ledger" aria-label="Orders">
    <header class="yf-ledger__head" data-reveal>
      <p class="yf-ledger__kicker">Entry 03 — The order book</p>
      <h2 class="yf-ledger__title">Orders, <em>bench to door</em></h2>
    </header>

    <div class="yf-ledger__tablewrap" data-reveal>
      <table class="yf-ledger__table">
        <thead>
          <tr><th scope="col">Order</th><th scope="col">Client</th><th scope="col">Piece</th><th scope="col">Value</th><th scope="col">Placed</th><th scope="col">State</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>

    <footer class="yf-ledger__footnotes">
      <p><sup>1</sup> “Advance” moves an order one state toward delivery and writes to the activity strip.</p>
    </footer>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 04 · Enquiries                                                      */
/* ------------------------------------------------------------------ */

function renderEnquiries() {
  const records = ENQUIRIES.map(
    (enquiry) => `
    <article class="yf-ledger__record" data-reveal>
      <header>
        <span class="yf-ledger__record-id">${escapeHtml(enquiry.id)}</span>
        <span class="yf-ledger__record-meta">${escapeHtml(enquiry.channel)} · ${escapeHtml(enquiry.time)}</span>
        <span class="yf-ledger__record-state" data-state="${escapeHtml(enquiry.state.toLowerCase())}">${escapeHtml(enquiry.state)}</span>
      </header>
      <h3>${escapeHtml(enquiry.subject)}</h3>
      <p>${escapeHtml(enquiry.excerpt)}</p>
      ${enquiry.state === 'New' ? `<button type="button" class="yf-ledger__advance" data-desk-action="reply-enquiry" data-id="${escapeHtml(enquiry.id)}">Mark replied ${arrowSVG()}</button>` : ''}
    </article>`
  ).join('');

  return `
  <section class="yf-ledger" aria-label="Enquiries">
    <header class="yf-ledger__head" data-reveal>
      <p class="yf-ledger__kicker">Entry 04 — The desk inbox</p>
      <h2 class="yf-ledger__title">Enquiries, <em>as they arrive</em></h2>
    </header>
    <div class="yf-ledger__records">${records}</div>
    <footer class="yf-ledger__footnotes">
      <p><sup>1</sup> New enquiries arrive from the house book, WhatsApp and the showroom phone.</p>
    </footer>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 05 · Customers                                                      */
/* ------------------------------------------------------------------ */

function renderCustomers() {
  const rows = CUSTOMERS.map(
    (customer) => `
    <tr data-reveal>
      <td>${escapeHtml(customer.name)}</td>
      <td>${escapeHtml(customer.location)}</td>
      <td class="yf-ledger__num">${customer.orders}</td>
      <td class="yf-ledger__num">${moneyHTML(customer.totalSpent)}</td>
      <td>${escapeHtml(customer.lastOrder)}</td>
    </tr>`
  ).join('');

  return `
  <section class="yf-ledger" aria-label="Customers">
    <header class="yf-ledger__head" data-reveal>
      <p class="yf-ledger__kicker">Entry 05 — The client book</p>
      <h2 class="yf-ledger__title">Customers, <em>kept by hand</em></h2>
    </header>
    <div class="yf-ledger__tablewrap" data-reveal>
      <table class="yf-ledger__table">
        <thead>
          <tr><th scope="col">Name</th><th scope="col">Where</th><th scope="col">Orders</th><th scope="col">Lifetime value</th><th scope="col">Last order</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <footer class="yf-ledger__footnotes">
      <p><sup>1</sup> Lifetime value sums delivered and in-progress orders per client.</p>
    </footer>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 06 · Settings — the desk's own page                                 */
/* ------------------------------------------------------------------ */

function renderSettings() {
  const settings = getSettings();
  const toggle = (key, label, hint) => `
    <label class="yf-ledger__toggle">
      <input type="checkbox" name="${key}" ${settings[key] ? 'checked' : ''} />
      <span class="yf-ledger__toggle-track" aria-hidden="true"></span>
      <span class="yf-ledger__toggle-label">${escapeHtml(label)}<small>${escapeHtml(hint)}</small></span>
    </label>`;

  return `
  <section class="yf-ledger" aria-label="Desk settings">
    <header class="yf-ledger__head" data-reveal>
      <p class="yf-ledger__kicker">Entry 06 — The desk's own page</p>
      <h2 class="yf-ledger__title">Settings, <em>written in pencil</em></h2>
    </header>

    <form class="yf-ledger__form" data-settings-form data-reveal>
      <label>
        <span>Desk hours</span>
        <input type="text" name="deskHours" value="${escapeHtml(settings.deskHours)}" autocomplete="off" />
      </label>
      <label>
        <span>Contact email</span>
        <input type="email" name="contactEmail" value="${escapeHtml(settings.contactEmail)}" autocomplete="off" />
      </label>
      <label>
        <span>Contact phone</span>
        <input type="tel" name="contactPhone" value="${escapeHtml(settings.contactPhone)}" autocomplete="off" />
      </label>
      <div class="yf-ledger__toggles">
        ${toggle('showroomOpen', 'Showroom open', 'Shows the desk as open on the public site.')}
        ${toggle('autoReply', 'Auto-reply to enquiries', 'Sends the house-book acknowledgement at once.')}
        ${toggle('lowStockAlerts', 'Low-stock alerts', 'Flags pieces below two on the bench.')}
      </div>
      <p class="yf-ledger__form-note" data-settings-note aria-live="polite"></p>
      <button type="submit" class="yf-ledger__save">Save the page ${arrowSVG()}</button>
    </form>

    <footer class="yf-ledger__footnotes">
      <p><sup>1</sup> Settings persist on this device (localStorage) until a backend lands.</p>
    </footer>
  </section>`;
}

function mountSettings(stageEl, api) {
  const form = stageEl.querySelector('[data-settings-form]');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    saveSettings({
      deskHours: String(data.get('deskHours') || '').trim(),
      contactEmail: String(data.get('contactEmail') || '').trim(),
      contactPhone: String(data.get('contactPhone') || '').trim(),
      showroomOpen: data.get('showroomOpen') === 'on',
      autoReply: data.get('autoReply') === 'on',
      lowStockAlerts: data.get('lowStockAlerts') === 'on',
    });
    const note = form.querySelector('[data-settings-note]');
    if (note) note.textContent = 'Saved — the desk page is rewritten.';
    api.echo('settings saved');
    api.prependActivity({ subject: 'Desk', event: 'Settings page rewritten', time: 'now' });
  });
}

/* ------------------------------------------------------------------ */
/* 07 · Keys — who may open the desk, and what they may do            */
/* ------------------------------------------------------------------ */

function renderKeys() {
  const keys = listKeys();
  const rows = keys.length
    ? keys
        .map(
          (key) => `
      <tr data-reveal>
        <td>${escapeHtml(key.name)}<span class="yf-ledger__piece-sub">${escapeHtml(key.email)}</span></td>
        <td><span class="yf-ledger__chip" data-state="${escapeHtml(key.role.toLowerCase())}">${escapeHtml(key.role)}</span></td>
        <td class="yf-ledger__num">${formatDate(key.createdAt)}</td>
        <td>${escapeHtml(key.status === 'revoked' ? 'Revoked' : 'Active')}</td>
        <td>${
          key.status === 'revoked'
            ? ''
            : `<button type="button" class="yf-ledger__advance" data-desk-action="revoke-key" data-id="${escapeHtml(key.email)}">Revoke</button>`
        }</td>
      </tr>`
        )
        .join('')
    : `<tr data-reveal><td colspan="5" class="yf-ledger__empty">No keys on this device yet.</td></tr>`;

  const matrix = KNOWN_ROLES.map((role) => {
    const held = ROLE_PERMISSIONS[role] || [];
    const cells = Object.keys(PERMISSIONS).map((permission) => {
      const yes = held.includes('*') || held.includes(permission);
      return `<span class="yf-ledger__matrix-cell${yes ? ' is-held' : ''}" title="${escapeHtml(PERMISSIONS[permission])}">${yes ? '●' : '○'}</span>`;
    }).join('');
    return `<tr data-reveal><td>${escapeHtml(role)}</td><td class="yf-ledger__matrix">${cells}</td></tr>`;
  }).join('');

  return `
  <section class="yf-ledger" aria-label="Desk keys">
    <header class="yf-ledger__head" data-reveal>
      <p class="yf-ledger__kicker">Entry 07 — The key cabinet</p>
      <h2 class="yf-ledger__title">Keys, <em>and what each may do</em></h2>
    </header>

    <div class="yf-ledger__tablewrap" data-reveal>
      <table class="yf-ledger__table">
        <thead>
          <tr><th scope="col">Keeper</th><th scope="col">Role</th><th scope="col">Joined</th><th scope="col">Standing</th><th scope="col"></th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>

    <figure class="yf-ledger__figure" data-reveal>
      <figcaption>What each role holds</figcaption>
      <div class="yf-ledger__tablewrap">
        <table class="yf-ledger__table yf-ledger__table--matrix">
          <thead>
            <tr><th scope="col">Role</th><th scope="col">${Object.values(PERMISSIONS).join(' · ')}</th></tr>
          </thead>
          <tbody>${matrix}</tbody>
        </table>
      </div>
    </figure>

    <footer class="yf-ledger__footnotes">
      <p><sup>1</sup> Keys are held on this device. Revoking one stops it signing in here — and nowhere else, until a server holds them.</p>
      <p><sup>2</sup> ● the role holds the permission · ○ it does not. A role is issued by the join code, never chosen at the keyboard.</p>
      <p><sup>3</sup> Roles gate what is shown here. The server must gate what is allowed — this page does not yet know who is asking.</p>
    </footer>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

export const ADMIN_VIEWS = [
  {
    id: 'overview',
    index: '01',
    label: 'Overview',
    command: 'overview',
    aliases: ['home', 'desk', 'ledger'],
    permission: 'desk.view',
    summary: () => `${openOrders().length} open orders · ${newEnquiries().length} new enquiries`,
    render: renderOverview,
  },
  {
    id: 'inventory',
    index: '02',
    label: 'Inventory',
    command: 'inventory',
    aliases: ['stock', 'bench', 'pieces'],
    permission: 'inventory.view',
    summary: () => {
      const counts = inventoryCounts();
      return `${INVENTORY.length} pieces · ${counts.bench} on the bench`;
    },
    render: renderInventory,
  },
  {
    id: 'orders',
    index: '03',
    label: 'Orders',
    command: 'orders',
    aliases: ['sales', 'order-book'],
    permission: 'orders.view',
    summary: () => `${openOrders().length} open · ${formatNaira(bookedValue())} booked`,
    summaryHTML: () => `${openOrders().length} open · ${moneyHTML(bookedValue())} booked`,
    render: renderOrders,
  },
  {
    id: 'enquiries',
    index: '04',
    label: 'Enquiries',
    command: 'enquiries',
    aliases: ['inbox', 'messages'],
    permission: 'enquiries.view',
    summary: () => `${newEnquiries().length} awaiting a reply`,
    render: renderEnquiries,
  },
  {
    id: 'customers',
    index: '05',
    label: 'Customers',
    command: 'customers',
    aliases: ['clients', 'client-book'],
    permission: 'customers.view',
    summary: () => `${CUSTOMERS.length} clients on the book`,
    render: renderCustomers,
  },
  {
    id: 'settings',
    index: '06',
    label: 'Settings',
    command: 'settings',
    aliases: ['config', 'desk-page'],
    permission: 'settings.view',
    summary: () => 'hours · contact · switches',
    render: renderSettings,
    mount: mountSettings,
  },
  {
    id: 'keys',
    index: '07',
    label: 'Keys',
    command: 'keys',
    aliases: ['access', 'roles', 'permissions'],
    permission: 'keys.manage',
    summary: () => `${listKeys().length} keys on this desk`,
    render: renderKeys,
  },
];

export function findViewByCommand(command) {
  const needle = String(command || '').trim().toLowerCase();
  if (!needle) return null;
  return (
    ADMIN_VIEWS.find(
      (view) => view.command === needle || view.aliases.includes(needle)
    ) || null
  );
}

export function setInventoryFilter(filter) {
  inventoryFilter = filter;
}

/**
 * Revokes a desk key held on this device.
 * @param {string} email
 * @returns {boolean}
 */
export function revokeDeskKey(email) {
  return revokeKey(email);
}
