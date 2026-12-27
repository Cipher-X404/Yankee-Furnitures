/**
 * Yankee Furniture — Persistent Barba Entry (single script for all pages)
 *
 * This module runs exactly once per browser session and owns the whole
 * navigation architecture: persistent global runtime, the Barba navigation
 * manager, the WebGL liquid distortion transition, scroll restoration and
 * Lenis pause/resume.
 *
 * It lives in <body> (not inside the Barba container), so it never re-executes
 * on intra-site navigation — the same way its global services (navigation,
 * footer, cursor, wishlist counter) never re-execute either.
 */

import { initBarba } from '@animations/barba.js';

initBarba();
