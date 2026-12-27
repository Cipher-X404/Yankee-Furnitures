/**
 * Yankee Furniture — The Desk (admin dashboard entry)
 * Standalone MPA entry: no Barba, no site chrome. Guards on the admin
 * session, then mounts the console-and-ledger instrument.
 */

import '@styles/main.css';
import '@styles/admin.css';
import { initGSAP } from '@animations/gsap-config.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { requireSession } from '@components/admin/admin-auth.js';
import { mountAdminDesk } from '@components/admin/admin-shell.js';

initGSAP();

async function boot() {
  const session = await requireSession();
  if (!session) return;
  document.body.classList.add('yf-admin-body');
  mountAdminDesk(document.getElementById('admin-root'), session);
  initSmoothScroll();
}

boot();
