// Checks an app repo before a release stage. Reads files and git; never
// contacts a store. Each finding is { level: 'fail'|'warn'|'ok', id, text }.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

function git(repo, args) {
  try {
    return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

export function globToRegExp(glob) {
  const re = glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]');
  return new RegExp(`(^|/)${re}$`);
}

function find(dir, test, depth = 6, out = []) {
  if (depth < 0 || !fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'build', 'Pods', 'DerivedData', '.gradle'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) find(p, test, depth - 1, out);
    else if (test(e.name, p)) out.push(p);
  }
  return out;
}

export function checkSecrets(repo, patterns) {
  const findings = [];
  const tracked = git(repo, ['ls-files']);
  if (tracked === null) {
    findings.push({ level: 'warn', id: 'not-a-git-repo', text: 'Not a git repository, so tracked secrets were not checked.' });
    return findings;
  }
  const res = patterns.map(globToRegExp);
  const bad = tracked.split('\n').filter((f) => f && res.some((r) => r.test(f)) && !/\.example$|\.sample$/.test(f));
  if (bad.length) {
    findings.push({ level: 'fail', id: 'secret-tracked', text: `Secret-shaped files are tracked by git: ${bad.join(', ')}. Remove them from history and rotate.` });
  } else {
    findings.push({ level: 'ok', id: 'secret-tracked', text: 'No secret-shaped files are tracked.' });
  }
  return findings;
}

export function checkProfile(repo) {
  const file = path.join(repo, 'release', 'RELEASE.md');
  if (!fs.existsSync(file)) {
    return [{ level: 'fail', id: 'profile-missing', text: 'release/RELEASE.md is missing. Run `mrel init` and fill it from the code (skill: release-profile).' }];
  }
  const text = fs.readFileSync(file, 'utf8');
  const todos = (text.match(/TODO/g) || []).length;
  return [todos
    ? { level: 'warn', id: 'profile-todo', text: `release/RELEASE.md still has ${todos} TODO marker(s).` }
    : { level: 'ok', id: 'profile-todo', text: 'release/RELEASE.md has no TODO markers.' }];
}

export function readGradle(repo) {
  const files = find(repo, (n) => n === 'build.gradle' || n === 'build.gradle.kts', 3)
    .filter((f) => /applicationId/.test(fs.readFileSync(f, 'utf8')));
  if (!files.length) return null;
  const text = fs.readFileSync(files[0], 'utf8');
  const grab = (key) => {
    const m = new RegExp(`${key}\\s*(?:=|\\s)\\s*["']?([\\w.]+)["']?`).exec(text);
    return m ? m[1] : null;
  };
  const target = /targetSdk(?:Version)?\s*(?:=|\s)\s*(\d+)/.exec(text) || /targetSdkVersion\((\d+)\)/.exec(text);
  return {
    file: path.relative(repo, files[0]),
    applicationId: grab('applicationId'),
    versionCode: grab('versionCode'),
    versionName: grab('versionName'),
    targetSdk: target ? Number(target[1]) : null,
  };
}

export function checkAndroid(repo, rules = {}, now = new Date()) {
  const g = readGradle(repo);
  if (!g) return [{ level: 'warn', id: 'gradle-missing', text: 'No build.gradle with an applicationId found within three levels.' }];
  const f = [{ level: 'ok', id: 'gradle', text: `${g.file}: ${g.applicationId} ${g.versionName ?? '?'} (${g.versionCode ?? '?'}), targetSdk ${g.targetSdk ?? '?'}` }];
  if (rules.minTargetSdk && g.targetSdk != null) {
    const active = !rules.minTargetSdkFrom || Date.parse(rules.minTargetSdkFrom) <= now;
    if (g.targetSdk < rules.minTargetSdk) {
      f.push({ level: active ? 'fail' : 'warn', id: 'android-target-sdk',
        text: `targetSdk ${g.targetSdk} is below Play's floor of ${rules.minTargetSdk} (${active ? 'in force since' : 'from'} ${rules.minTargetSdkFrom}). Source: ${rules.source}` });
    }
  } else if (g.targetSdk == null) {
    f.push({ level: 'warn', id: 'android-target-sdk', text: 'targetSdk is not a literal in Gradle (version catalog or variable); check it by hand.' });
  }
  const last = lastHistoryBuild(repo);
  if (last != null && g.versionCode && /^\d+$/.test(g.versionCode) && Number(g.versionCode) <= last) {
    f.push({ level: 'fail', id: 'unused-build-number', text: `versionCode ${g.versionCode} is not above the last recorded build ${last} in RELEASE.md.` });
  }
  return f;
}

export function readIosVersions(repo) {
  const pbx = find(repo, (n) => n === 'project.pbxproj', 4);
  const marketing = new Set();
  const builds = new Set();
  for (const p of pbx) {
    const t = fs.readFileSync(p, 'utf8');
    for (const m of t.matchAll(/MARKETING_VERSION = ([^;]+);/g)) marketing.add(m[1].replace(/"/g, ''));
    for (const m of t.matchAll(/CURRENT_PROJECT_VERSION = ([^;]+);/g)) builds.add(m[1].replace(/"/g, ''));
  }
  const ymls = find(repo, (n) => n === 'project.yml', 2);
  for (const y of ymls) {
    const t = fs.readFileSync(y, 'utf8');
    for (const m of t.matchAll(/MARKETING_VERSION:\s*"?([\w.]+)"?/g)) marketing.add(m[1]);
    for (const m of t.matchAll(/CURRENT_PROJECT_VERSION:\s*"?([\w.]+)"?/g)) builds.add(m[1]);
  }
  const literal = find(repo, (n) => n === 'Info.plist', 4).filter((p) =>
    /<key>CFBundleShortVersionString<\/key>\s*<string>\d/.test(fs.readFileSync(p, 'utf8')));
  return { marketing: [...marketing], builds: [...builds], literalPlists: literal.map((p) => path.relative(repo, p)) };
}

export function checkIos(repo) {
  const v = readIosVersions(repo);
  if (!v.marketing.length && !v.builds.length) {
    return [{ level: 'warn', id: 'xcode-missing', text: 'No MARKETING_VERSION or CURRENT_PROJECT_VERSION found in project.pbxproj or project.yml.' }];
  }
  const f = [{ level: 'ok', id: 'ios-versions', text: `Marketing ${v.marketing.join(', ') || '?'}, build ${v.builds.join(', ') || '?'}` }];
  if (v.marketing.length > 1 || v.builds.length > 1) {
    f.push({ level: 'warn', id: 'ios-extensions-match', text: 'Targets disagree on version or build. App, extensions and watch app must match.' });
  }
  if (v.literalPlists.length) {
    f.push({ level: 'warn', id: 'ios-plist-override', text: `Literal versions in ${v.literalPlists.join(', ')} override build settings. Check the built plist.` });
  }
  const last = lastHistoryBuild(repo);
  const b = v.builds.find((x) => /^\d+$/.test(x));
  if (last != null && b && Number(b) <= last) {
    f.push({ level: 'fail', id: 'unused-build-number', text: `Build ${b} is not above the last recorded build ${last} in RELEASE.md.` });
  }
  return f;
}

// The History table in RELEASE.md: | Version | Build | ... Returns the highest build.
export function lastHistoryBuild(repo) {
  const file = path.join(repo, 'release', 'RELEASE.md');
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  const idx = text.indexOf('## History');
  if (idx < 0) return null;
  let max = null;
  for (const line of text.slice(idx).split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length > 3 && /^\d+$/.test(cells[2])) max = Math.max(max ?? 0, Number(cells[2]));
  }
  return max;
}

// Verifies every manifest entry: { file, width, height, sha256 }.
export function checkScreenshots(repo) {
  const manifests = find(path.join(repo, 'release'), (n) => /^screenshots.*\.json$/.test(n), 3);
  const f = [];
  for (const m of manifests) {
    let list;
    try { list = JSON.parse(fs.readFileSync(m, 'utf8')); } catch { f.push({ level: 'fail', id: 'screenshots', text: `${m}: not valid JSON.` }); continue; }
    if (!Array.isArray(list)) list = list.screenshots || [];
    const bad = [];
    for (const s of list) {
      const p = path.resolve(path.dirname(m), s.file);
      if (!fs.existsSync(p)) { bad.push(`${s.file} missing`); continue; }
      const buf = fs.readFileSync(p);
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      if (s.sha256 && s.sha256 !== sha) bad.push(`${s.file} checksum differs`);
      if (buf.slice(1, 4).toString() === 'PNG' && s.width && s.height) {
        const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
        if (w !== s.width || h !== s.height) bad.push(`${s.file} is ${w}x${h}, manifest says ${s.width}x${s.height}`);
      }
    }
    f.push(bad.length
      ? { level: 'fail', id: 'screenshots', text: `${path.relative(repo, m)}: ${bad.join('; ')}` }
      : { level: 'ok', id: 'screenshots', text: `${path.relative(repo, m)}: ${list.length} screenshot(s) match.` });
  }
  return f;
}

export function preflight(repo, platform, kit) {
  const findings = [
    ...checkProfile(repo),
    ...checkSecrets(repo, kit.config.secretPatterns || []),
    ...checkScreenshots(repo),
  ];
  if (platform === 'android') findings.push(...checkAndroid(repo, kit.config.rules?.android));
  if (platform === 'ios') findings.push(...checkIos(repo));
  return findings;
}
