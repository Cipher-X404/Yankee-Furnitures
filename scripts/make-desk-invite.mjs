#!/usr/bin/env node
/**
 * Yankee Furniture — The Desk · Join-code issuer
 *
 * Mints a join code for a new desk keeper and prints the hash to put in
 * `.env`. Only the *hash* ships in the built site; the code itself is
 * handed to the keeper out of band and never enters the bundle.
 *
 *   npm run desk:invite                 # Owner code
 *   npm run desk:invite -- --role Workshop
 *   npm run desk:invite -- --role Showroom --count 3
 *
 * The hash is computed the same way the desk computes it:
 *   sha256("yf-desk-invite::" + code)
 */

import { createHash, randomBytes } from 'node:crypto';

const ROLES = ['Owner', 'Workshop', 'Showroom'];

function parseArgs(argv) {
  const args = { role: 'Owner', count: 1 };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--role' && argv[i + 1]) {
      args.role = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--count' && argv[i + 1]) {
      args.count = Math.max(1, Number.parseInt(argv[i + 1], 10) || 1);
      i += 1;
    }
  }
  return args;
}

/** Human-friendly code: four groups of four, no ambiguous characters. */
function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const groups = [];
  for (let g = 0; g < 4; g += 1) {
    let group = '';
    for (let i = 0; i < 4; i += 1) {
      group += alphabet[randomBytes(1)[0] % alphabet.length];
    }
    groups.push(group);
  }
  return `DESK-${groups.join('-')}`;
}

function hashCode(code) {
  return createHash('sha256').update(`yf-desk-invite::${code}`).digest('hex');
}

const { role, count } = parseArgs(process.argv.slice(2));

if (!ROLES.includes(role)) {
  console.error(`\n  Unknown role "${role}". Choose one of: ${ROLES.join(', ')}\n`);
  process.exit(1);
}

const hashes = {};
console.log('\n  Yankee Furnitures — The Desk · join codes\n');

for (let i = 0; i < count; i += 1) {
  const code = makeCode();
  const hash = hashCode(code);
  hashes[hash] = role;
  console.log(`  code   ${code}`);
  console.log(`  role   ${role}`);
  console.log(`  hash   ${hash}\n`);
}

const envLine = `VITE_DESK_INVITE_HASHES='${JSON.stringify(hashes)}'`;

console.log('  Add to .env, then rebuild so the desk learns the codes:\n');
console.log(`    ${envLine}\n`);
console.log('  Hand the code to the keeper out of band. Only the hash ships.\n');

if (count > 1) {
  console.log('  Note: this run replaces the whole allow-list — merge it with any');
  console.log('  codes already issued, or those keepers will no longer be able to join.\n');
}
