/**
 * Yankee Furniture — The Desk · Open a key (Threshold entry)
 * Standalone MPA entry. Already signed in? Straight to the desk.
 */

import '@styles/main.css';
import '@styles/admin.css';
import { initGSAP } from '@animations/gsap-config.js';
import { getSession, goToDesk } from '@components/admin/admin-auth.js';
import { mountAuthPage } from '@components/admin/admin-auth-ui.js';

initGSAP();

if (getSession()) {
  goToDesk();
} else {
  document.body.classList.add('yf-admin-body');
  mountAuthPage(document.getElementById('admin-root'), 'signup');
}
