// `mrel new`: scaffold a new kit repo (the mkdocs-new of release kits).
// `mrel init`: add the per-repo release profile and harness file to an app repo.
import fs from 'node:fs';
import path from 'node:path';

function copyDir(src, dst, skip = () => false) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (skip(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d, skip); else fs.copyFileSync(s, d);
  }
}

function fill(text, vars) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : `{{${k}}}`));
}

export function scaffoldKit(dir, { name, title, platforms, engine }) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error('--name must be kebab-case');
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty`);
  const tpl = path.join(engine, 'templates', 'kit');
  const vars = { name, title, platforms_json: JSON.stringify(platforms), platforms: platforms.join(', '), year: String(new Date().getFullYear()) };
  const out = [];
  const walk = (src, rel = '') => {
    for (const e of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, e.name);
      const r = path.join(rel, fill(e.name.replace(/^_dot_/, '.'), vars));
      if (e.isDirectory()) walk(s, r);
      else {
        const d = path.join(dir, r);
        fs.mkdirSync(path.dirname(d), { recursive: true });
        fs.writeFileSync(d, fill(fs.readFileSync(s, 'utf8'), vars));
        out.push(`  created ${r}`);
      }
    }
  };
  walk(tpl);
  for (const p of platforms) fs.mkdirSync(path.join(dir, 'plugins', name, 'issues', p), { recursive: true });
  // The engine itself, minus its templates, travels with the new kit.
  copyDir(engine, path.join(dir, 'plugins', name, 'harness'), (n) => n === 'templates' || n === 'harness.example.json');
  out.push(`  copied the harness into plugins/${name}/harness/`);
  out.push(`\nNext: cd ${path.relative(process.cwd(), dir) || '.'} && node plugins/${name}/harness/mrel.mjs check && node plugins/${name}/harness/mrel.mjs build`);
  return out;
}

export function initRepo(repo, kit, platform) {
  const out = [];
  const rel = path.join(repo, 'release');
  fs.mkdirSync(rel, { recursive: true });
  const profile = path.join(rel, 'RELEASE.md');
  if (fs.existsSync(profile)) out.push('kept release/RELEASE.md (already there)');
  else if (kit.config.profileTemplate) {
    fs.copyFileSync(path.join(kit.root, kit.config.profileTemplate), profile);
    out.push('created release/RELEASE.md: fill it from the code (skill: release-profile)');
  }
  const harness = path.join(rel, 'harness.json');
  if (fs.existsSync(harness)) out.push('kept release/harness.json (already there)');
  else if (kit.config.harnessTemplate) {
    const h = JSON.parse(fs.readFileSync(path.join(kit.root, kit.config.harnessTemplate), 'utf8'));
    if (platform) h.platform = platform;
    if (platform === 'ios') {
      h.steps = {
        test: { stage: 'prepare', cmd: 'xcodebuild test -scheme TODO -destination "platform=iOS Simulator,name=iPhone 16" -collect-test-diagnostics never' },
        archive: { stage: 'prepare', cmd: 'xcodebuild archive -scheme TODO -archivePath build/App.xcarchive', caveats: ['unused-build-number', 'ios-plist-override'] },
        'upload-testflight': { stage: 'test', cmd: 'xcodebuild -exportArchive -archivePath build/App.xcarchive -exportOptionsPlist release/ExportOptions.plist -exportPath build/export', caveats: ['ios-extensions-match', 'ios-processing'] },
        'submit-review': { stage: 'review', irreversible: true, cmd: 'echo "Submit in App Store Connect, or run your submit script here"', caveats: ['ios-ready-vs-waiting', 'ios-release-type'] },
      };
    }
    fs.writeFileSync(harness, JSON.stringify(h, null, 2) + '\n');
    out.push('created release/harness.json: replace the example commands with this repo\'s own');
  }
  const gi = path.join(repo, '.gitignore');
  const current = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
  const missing = (kit.config.secretPatterns || []).filter((p) => !current.split('\n').includes(p));
  if (missing.length) {
    fs.appendFileSync(gi, `${current && !current.endsWith('\n') ? '\n' : ''}\n# Release secrets (mrel init)\n${missing.join('\n')}\n`);
    out.push(`added ${missing.length} secret pattern(s) to .gitignore`);
  }
  out.push('add to CLAUDE.md: "Release facts: release/RELEASE.md. Release steps: the mobile-release plugin (mrel)."');
  return out;
}
