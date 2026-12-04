#!/usr/bin/env node
// mrel: the release harness. Zero dependencies, Node 18+.
// Reads the kit (skills, known issues, rules) and checks or runs release steps
// in an app repo with the caveats for each stage printed before it runs.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { findKitRoot, loadKit, selectIssues, daysSince, firstParagraph } from './lib/kit.mjs';
import { preflight } from './lib/preflight.mjs';
import { buildSite } from './lib/site.mjs';
import { scaffoldKit, initRepo } from './lib/scaffold.mjs';
import { checkKit } from './lib/check.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HELP = `mrel: release harness and knowledge kit

App repo commands (run inside the app repo, or pass --repo):
  mrel init [--platform ios|android]     add release/RELEASE.md and release/harness.json
  mrel preflight <ios|android> [--stage s] [--json]
                                         check the repo, then print the stage's caveats
  mrel caveats [ios|android] [--stage s] the known issues for a platform and stage
  mrel run <step> [--approved-by NAME] [--dry-run]
                                         run a step from release/harness.json: preflight,
                                         caveats, then the command; irreversible steps
                                         need --approved-by; every run is logged
  mrel learn "<title>" --platform p --stage s [--severity warn] [--seen-in public-repo]
                                         draft a known issue in the kit (then open a PR)
  mrel request "<title>" [--brief ".."] [--kind fix|missing|stale|verify]
                                         ask for a kit change: Ruche queue if configured,
                                         otherwise a prefilled GitHub issue link

Kit commands (run inside a kit repo):
  mrel check [--strict]                  validate skills and issues, flag stale ones
  mrel build [--out site]                build the static docs site and issues.json
  mrel new <dir> --name <slug> --title "..." [--platforms a,b]
                                         scaffold a new kit repo of this kind
  mrel doctor                            tools on PATH, kit location, stale issues

Stages: prepare, test, review, release. Platforms: ios, android.
Env: MREL_KIT (kit path), RUCHE_KEY and RUCHE_CLI (queue), MREL_QUEUE.`;

function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[k] = true;
      else { out[k] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

function kitOrDie(opt) {
  const root = opt.kit || process.env.MREL_KIT || findKitRoot(process.cwd()) || findKitRoot(HERE);
  if (!root) die('No kit found. Set MREL_KIT or run inside a kit repo.');
  return loadKit(root);
}

function die(msg, code = 2) { console.error(`mrel: ${msg}`); process.exit(code); }

const mark = { fail: 'FAIL', warn: 'WARN', ok: ' ok ' };

function printCaveats(kit, platform, stage) {
  const list = selectIssues(kit, { platform, stage });
  const order = { blocker: 0, warn: 1, info: 2 };
  list.sort((a, b) => order[a.severity] - order[b.severity]);
  console.log(`\nCaveats: ${platform || 'all'} / ${stage || 'all stages'} (${list.length})`);
  for (const i of list) {
    const stale = daysSince(i.data.checked) > (kit.config.staleAfterDays || 180) ? ' [re-verify]' : '';
    console.log(`  - [${i.severity}] ${i.data.title || i.id} (${i.id})${stale}`);
    console.log(`      ${firstParagraph(i.body).slice(0, 220)}`);
  }
  return list;
}

function readHarness(repo) {
  const file = path.join(repo, 'release', 'harness.json');
  if (!fs.existsSync(file)) die('release/harness.json is missing. Run `mrel init` first.');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function gitHead(repo) {
  try { return execFileSync('git', ['-C', repo, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; }
}

function cmdRun(opt) {
  const repo = path.resolve(opt.repo || '.');
  const kit = kitOrDie(opt);
  const h = readHarness(repo);
  const name = opt._[1];
  const step = h.steps?.[name];
  if (!step) die(`No step "${name}". Steps: ${Object.keys(h.steps || {}).join(', ')}`);
  const platform = step.platform || h.platform;
  console.log(`Step ${name} (${platform}, stage ${step.stage})${step.irreversible ? ', IRREVERSIBLE' : ''}`);
  const findings = step.preflight === false ? [] : preflight(repo, platform, kit);
  for (const f of findings) if (f.level !== 'ok') console.log(`  ${mark[f.level]} ${f.text}`);
  const fails = findings.filter((f) => f.level === 'fail');
  printCaveats(kit, platform, step.stage);
  for (const id of step.caveats || []) {
    if (!kit.issues.find((i) => i.id === id)) console.log(`  (unknown caveat id "${id}" in harness.json)`);
  }
  if (fails.length && !opt.force) die(`${fails.length} preflight failure(s). Fix them, or pass --force with a reason in --note.`, 1);
  if (step.irreversible && !opt['approved-by']) {
    die(`"${name}" cannot be undone. Get the owner's go-ahead for this app, version and build, then rerun with --approved-by "<name>".`, 3);
  }
  const entry = { time: new Date().toISOString(), step: name, stage: step.stage, cmd: step.cmd, commit: gitHead(repo), approvedBy: opt['approved-by'] || null, note: opt.note || null, forced: Boolean(opt.force && fails.length) };
  if (opt['dry-run']) { console.log(`\nDry run, would execute: ${step.cmd}`); return; }
  console.log(`\n$ ${step.cmd}`);
  const r = spawnSync(step.cmd, { cwd: repo, shell: true, stdio: 'inherit' });
  entry.exit = r.status;
  fs.mkdirSync(path.join(repo, 'release'), { recursive: true });
  fs.appendFileSync(path.join(repo, 'release', 'runs.jsonl'), JSON.stringify(entry) + '\n');
  console.log(`\nLogged to release/runs.jsonl (exit ${r.status}). Read the store back before calling the stage done.`);
  process.exit(r.status ?? 1);
}

function cmdLearn(opt) {
  const kit = kitOrDie(opt);
  const title = opt._[1];
  if (!title || !opt.platform || !opt.stage) die('Usage: mrel learn "<title>" --platform ios|android|all --stage prepare|test|review|release|all');
  const id = opt.id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const file = path.join(kit.root, 'issues', opt.platform, `${id}.md`);
  if (fs.existsSync(file)) die(`${path.relative(process.cwd(), file)} already exists. Edit it instead (add your repo to seen_in only if that repo is public).`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(file, `---
id: ${id}
title: ${title}
platform: ${opt.platform}
stage: ${opt.stage}
severity: ${opt.severity || 'warn'}
checked: ${today}
${opt.source ? `source: ${opt.source}\n` : ''}seen_in: [${opt['seen-in'] || ''}]
---

## Symptom

What you saw, in words someone can search for.

## Cause

Why it happens, if known. Say "unknown" rather than guess.

## Fix

What worked. Link the store's own page when it says so.
`);
  console.log(`Drafted ${file}\nFill in Symptom, Cause and Fix, run \`mrel check\`, then open a pull request.`);
}

function cmdRequest(opt) {
  const kit = kitOrDie(opt);
  const title = opt._[1];
  if (!title) die('Usage: mrel request "<title>" [--brief ".."] [--kind fix|missing|stale|verify]');
  const kind = opt.kind || 'fix';
  const brief = opt.brief || '';
  const queue = process.env.MREL_QUEUE || kit.config.queue;
  const cli = process.env.RUCHE_CLI || 'ruche';
  if (process.env.RUCHE_KEY && queue) {
    const r = spawnSync(cli, ['add', queue, '--title', title, '--brief', brief || title, '--kind', kind, '--tag', kit.config.name], { stdio: 'inherit', shell: process.platform === 'win32' });
    if (r.status === 0) { console.log(`Queued on Ruche "${queue}".`); return; }
    console.log('Ruche did not accept it (only owner and agent keys can add items). Falling back to a GitHub issue.');
  }
  if (!kit.config.repo) die('No repo in kit.json, and no Ruche key. Write the request down for the owner.');
  const body = `**Kind:** ${kind}\n\n${brief}\n\n_Filed with \`mrel request\`._`;
  const url = `${kit.config.repo.replace(/\/$/, '')}/issues/new?labels=${encodeURIComponent('request,' + kind)}&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  console.log(`Open this to file the request:\n${url}`);
}

function cmdDoctor(opt) {
  const kit = kitOrDie(opt);
  console.log(`Kit: ${kit.config.title} at ${kit.root}`);
  console.log(`Node ${process.versions.node}${Number(process.versions.node.split('.')[0]) < 18 ? ' (needs 18+)' : ''}`);
  const tools = { ios: ['xcodebuild', 'xcrun'], android: ['java', 'keytool', 'jarsigner', 'bundletool'], queue: ['ruche'] };
  const which = (t) => spawnSync(process.platform === 'win32' ? 'where' : 'which', [t], { stdio: 'ignore' }).status === 0;
  for (const [group, list] of Object.entries(tools)) {
    console.log(`  ${group}: ${list.map((t) => `${t} ${which(t) ? 'yes' : 'no'}`).join(', ')}`);
  }
  const stale = kit.issues.filter((i) => daysSince(i.data.checked) > (kit.config.staleAfterDays || 180));
  console.log(`Known issues: ${kit.issues.length}, stale: ${stale.length}`);
  for (const i of stale) console.log(`  re-verify ${i.id} (checked ${i.data.checked || 'never'}): mrel request "Re-verify ${i.id}" --kind stale`);
}

const opt = args(process.argv.slice(2));
const cmd = opt.help || opt.h ? 'help' : opt._[0];
switch (cmd) {
  case 'preflight': {
    const platform = opt._[1];
    if (!['ios', 'android'].includes(platform)) die('Usage: mrel preflight <ios|android> [--stage s]');
    const kit = kitOrDie(opt);
    const repo = path.resolve(opt.repo || '.');
    const findings = preflight(repo, platform, kit);
    if (opt.json) { console.log(JSON.stringify({ findings, caveats: selectIssues(kit, { platform, stage: opt.stage }).map((i) => i.id) }, null, 2)); }
    else {
      console.log(`Preflight ${platform} in ${repo}`);
      for (const f of findings) console.log(`  ${mark[f.level]} ${f.text}`);
      printCaveats(kit, platform, opt.stage);
    }
    process.exit(findings.some((f) => f.level === 'fail') ? 1 : 0);
  }
  case 'caveats': printCaveats(kitOrDie(opt), opt._[1], opt.stage); break;
  case 'run': cmdRun(opt); break;
  case 'learn': cmdLearn(opt); break;
  case 'request': cmdRequest(opt); break;
  case 'doctor': cmdDoctor(opt); break;
  case 'init': {
    const kit = kitOrDie(opt);
    for (const line of initRepo(path.resolve(opt.repo || '.'), kit, opt.platform)) console.log(line);
    break;
  }
  case 'check': {
    const kit = kitOrDie(opt);
    const { errors, warnings } = checkKit(kit);
    for (const w of warnings) console.log(`WARN ${w}`);
    for (const e of errors) console.log(`FAIL ${e}`);
    console.log(`${kit.skills.length} skill files, ${kit.issues.length} issues: ${errors.length} error(s), ${warnings.length} warning(s).`);
    process.exit(errors.length || (opt.strict && warnings.length) ? 1 : 0);
  }
  case 'build': {
    const kit = kitOrDie(opt);
    const out = path.resolve(opt.out || path.join(kit.root, '..', '..', 'site'));
    const r = buildSite(kit, out);
    console.log(`Built ${r.pages} pages into ${out}`);
    break;
  }
  case 'new': {
    const dir = opt._[1];
    if (!dir || !opt.name) die('Usage: mrel new <dir> --name <slug> --title "..." [--platforms ios,android]');
    for (const line of scaffoldKit(path.resolve(dir), { name: opt.name, title: opt.title || opt.name, platforms: (opt.platforms || 'ios,android').split(','), engine: HERE })) console.log(line);
    break;
  }
  case undefined: case 'help': console.log(HELP); break;
  default: die(`Unknown command "${cmd}". Run mrel help.`);
}
