#!/usr/bin/env node
// Posts a proposals file (kept outside this public repo) to the Ruche queue
// as human-only items. Usage: node scripts/seed-queue.mjs <proposals.json> [--apply]
// Dry run by default; --apply needs RUCHE_KEY set to an owner or agent key.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const apply = process.argv.includes('--apply');
const queue = process.env.MREL_QUEUE || 'mobile-release';
const cli = process.env.RUCHE_CLI || 'ruche';
const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!file) { console.error('Usage: node scripts/seed-queue.mjs <proposals.json> [--apply]'); process.exit(2); }
const items = JSON.parse(fs.readFileSync(file, 'utf8'));
let failed = 0;
for (const i of items) {
  const repo = i.repo.split('/').pop();
  const a = ['add', queue, '--title', `${i.title} (${repo})`, '--brief', `${i.brief}\n\nEvidence: ${i.repo}:${i.evidence}`,
    '--done-when', i.done_when, '--kind', i.kind, '--tag', `needs-${i.needs_human}`, '--tag', repo];
  if (!apply) { console.log(`would add: [needs-${i.needs_human}] ${i.title} (${repo})`); continue; }
  const r = spawnSync(cli, a, { stdio: 'inherit' });
  if (r.status !== 0) failed++;
}
console.log(apply ? `${items.length - failed} added, ${failed} failed.` : `${items.length} item(s). Rerun with --apply and RUCHE_KEY set.`);
process.exit(failed ? 1 : 0);
