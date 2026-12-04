import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadKit, parseFrontmatter, selectIssues } from '../plugins/mobile-release/harness/lib/kit.mjs';
import { checkKit } from '../plugins/mobile-release/harness/lib/check.mjs';
import { checkAndroid, checkSecrets, globToRegExp, lastHistoryBuild } from '../plugins/mobile-release/harness/lib/preflight.mjs';
import { render } from '../plugins/mobile-release/harness/lib/markdown.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KIT = path.join(ROOT, 'plugins', 'mobile-release');
const MREL = path.join(KIT, 'harness', 'mrel.mjs');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'mrel-'));
const mrel = (cwd, ...a) => spawnSync(process.execPath, [MREL, ...a], { cwd, encoding: 'utf8', env: { ...process.env, MREL_KIT: KIT, RUCHE_KEY: '' } });

test('the shipped kit passes its own check', () => {
  const { errors } = checkKit(loadKit(KIT));
  assert.deepEqual(errors, []);
});

test('frontmatter parses lists and quotes', () => {
  const { data, body } = parseFrontmatter('---\nid: a\nseen_in: [x, y]\ntitle: "q"\n---\nhello');
  assert.deepEqual(data, { id: 'a', seen_in: ['x', 'y'], title: 'q' });
  assert.equal(body, 'hello');
});

test('issue selection includes "all" platform and stage', () => {
  const kit = loadKit(KIT);
  const ids = selectIssues(kit, { platform: 'android', stage: 'test' }).map((i) => i.id);
  assert.ok(ids.includes('android-12-testers'));
  assert.ok(ids.includes('stage-words'));
  assert.ok(!ids.some((id) => id.startsWith('ios')));
});

test('glob patterns match nested paths only on the file name', () => {
  assert.ok(globToRegExp('*.jks').test('app/upload.jks'));
  assert.ok(globToRegExp('keystore.properties').test('keystore.properties'));
  assert.ok(!globToRegExp('*.p8').test('notes.p8.md'));
});

function fakeRepo(gradle) {
  const dir = tmp();
  execFileSync('git', ['init', '-q', dir]);
  fs.mkdirSync(path.join(dir, 'app'));
  fs.writeFileSync(path.join(dir, 'app', 'build.gradle.kts'), gradle);
  return dir;
}

test('android preflight fails a targetSdk below the floor once it is in force', () => {
  const dir = fakeRepo('applicationId = "a.b"\ntargetSdk = 35\nversionCode = 3\n');
  const rules = { minTargetSdk: 36, minTargetSdkFrom: '2026-08-31', source: 'x' };
  const after = checkAndroid(dir, rules, new Date('2026-12-01'));
  assert.equal(after.find((f) => f.id === 'android-target-sdk').level, 'fail');
  const before = checkAndroid(dir, rules, new Date('2026-06-01'));
  assert.equal(before.find((f) => f.id === 'android-target-sdk').level, 'warn');
});

test('a versionCode at or below the recorded history fails', () => {
  const dir = fakeRepo('applicationId = "a.b"\ntargetSdk = 36\nversionCode = 4\n');
  fs.mkdirSync(path.join(dir, 'release'));
  fs.writeFileSync(path.join(dir, 'release', 'RELEASE.md'), '## History\n\n| Version | Build | Stage |\n|---|---|---|\n| 1.0 | 4 | release |\n');
  assert.equal(lastHistoryBuild(dir), 4);
  assert.ok(checkAndroid(dir, {}).some((f) => f.id === 'unused-build-number' && f.level === 'fail'));
});

test('tracked secrets fail, ignored ones do not', () => {
  const dir = fakeRepo('applicationId = "a.b"\n');
  fs.writeFileSync(path.join(dir, 'upload.jks'), 'x');
  execFileSync('git', ['-C', dir, 'add', 'upload.jks']);
  assert.equal(checkSecrets(dir, ['*.jks'])[0].level, 'fail');
  execFileSync('git', ['-C', dir, 'rm', '-q', '--cached', 'upload.jks']);
  assert.equal(checkSecrets(dir, ['*.jks'])[0].level, 'ok');
});

test('init, then an irreversible step refuses without --approved-by', () => {
  const dir = fakeRepo('applicationId = "a.b"\ntargetSdk = 36\nversionCode = 9\n');
  assert.equal(mrel(dir, 'init', '--platform', 'android').status, 0);
  assert.ok(fs.existsSync(path.join(dir, 'release', 'RELEASE.md')));
  const r = mrel(dir, 'run', 'promote-production', '--dry-run');
  assert.equal(r.status, 3);
  assert.match(r.stderr, /cannot be undone/);
  const ok = mrel(dir, 'run', 'promote-production', '--dry-run', '--approved-by', 'owner');
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /Dry run/);
});

test('a real run is logged to release/runs.jsonl', () => {
  const dir = fakeRepo('applicationId = "a.b"\ntargetSdk = 36\nversionCode = 9\n');
  mrel(dir, 'init', '--platform', 'android');
  const h = JSON.parse(fs.readFileSync(path.join(dir, 'release', 'harness.json'), 'utf8'));
  h.steps.hello = { stage: 'prepare', cmd: 'node -e "process.exit(0)"', preflight: false };
  fs.writeFileSync(path.join(dir, 'release', 'harness.json'), JSON.stringify(h));
  assert.equal(mrel(dir, 'run', 'hello').status, 0);
  const log = fs.readFileSync(path.join(dir, 'release', 'runs.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.equal(log[0].step, 'hello');
  assert.equal(log[0].exit, 0);
});

test('request without a queue key prints a prefilled GitHub issue link', () => {
  const r = mrel(tmp(), 'request', 'Play renamed the App content page', '--kind', 'stale');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /issues\/new\?labels=request%2Cstale&title=Play%20renamed/);
});

test('markdown renders tables, code and links', () => {
  const { html, toc } = render('## A b\n\n| x | y |\n|---|---|\n| `1` | [l](a.md) |\n\n```sh\necho <hi>\n```', { linkFix: (u) => u.replace(/\.md$/, '.html') });
  assert.match(html, /<h2 id="a-b">/);
  assert.match(html, /<td><code>1<\/code><\/td>/);
  assert.match(html, /href="a.html"/);
  assert.match(html, /echo &lt;hi&gt;/);
  assert.equal(toc[0].id, 'a-b');
});

test('build writes the site and issues.json', () => {
  const out = tmp();
  assert.equal(mrel(ROOT, 'build', '--out', out).status, 0);
  const data = JSON.parse(fs.readFileSync(path.join(out, 'issues.json'), 'utf8'));
  assert.ok(data.issues.length >= 20);
  assert.ok(fs.existsSync(path.join(out, 'issues', 'android-12-testers.html')));
  assert.ok(fs.existsSync(path.join(out, 'skills', 'ios-publish.html')));
});

test('new scaffolds a kit that checks and builds on its own', () => {
  const dir = path.join(tmp(), 'web-release');
  const r = mrel(ROOT, 'new', dir, '--name', 'web-release', '--title', 'Web Release Kit', '--platforms', 'web');
  assert.equal(r.status, 0, r.stderr);
  const own = path.join(dir, 'plugins', 'web-release', 'harness', 'mrel.mjs');
  const env = { ...process.env, MREL_KIT: '' };
  const check = spawnSync(process.execPath, [own, 'check'], { cwd: dir, encoding: 'utf8', env });
  assert.equal(check.status, 0, check.stdout + check.stderr);
  const build = spawnSync(process.execPath, [own, 'build', '--out', path.join(dir, 'site')], { cwd: dir, encoding: 'utf8', env });
  assert.equal(build.status, 0, build.stderr);
  const market = JSON.parse(fs.readFileSync(path.join(dir, '.claude-plugin', 'marketplace.json'), 'utf8'));
  assert.equal(market.plugins[0].name, 'web-release');
});

test('check fails an issue that leaks private details', () => {
  const kit = loadKit(KIT);
  const fake = path.join(tmp(), 'leak.md');
  fs.writeFileSync(fake, '---\nid: leak\n---\nKey for com.example.app sent to a@b.co\n');
  kit.issues.push({ file: fake, id: 'leak', data: { title: 'x', checked: '2026-12-01' }, body: 'x', platform: 'all', stage: 'all', severity: 'info' });
  const { errors } = checkKit(kit);
  assert.ok(errors.some((e) => /bundle ID/.test(e)));
  assert.ok(errors.some((e) => /email/.test(e)));
});
