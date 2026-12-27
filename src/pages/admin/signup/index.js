/**
 * Yankee Furniture — The Desk · Redeem a join code (Threshold entry)
 * Standalone MPA entry. Already signed in? Straight to the desk.
 */

import '@styles/main.css';
import '@styles/admin.css';
import { initGSAP } from '@animations/gsap-config.js';
import { getSession, goToDesk } from '@components/admin/admin-auth.js';
import { mountAuthPage } from '@components/admin/admin-auth-ui.js';

initGSAP();

async function boot() {
  if (await getSession()) {
    goToDesk();
    return;
  }
  document.body.classList.add('yf-admin-body');
  mountAuthPage(document.getElementById('admin-root'), 'signup');
}

boot();
