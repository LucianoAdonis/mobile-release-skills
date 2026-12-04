// Loads a kit: kit.json, the skills, the guides and the known issues.
// Zero dependencies. A kit is any directory holding a kit.json.
import fs from 'node:fs';
import path from 'node:path';

export function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('[') && v.endsWith(']')) {
      v = v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (/^".*"$|^'.*'$/.test(v)) {
      v = v.slice(1, -1);
    }
    data[kv[1]] = v;
  }
  return { data, body: text.slice(m[0].length) };
}

function walk(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!e.name.startsWith('_')) out.push(...walk(p, ext)); }
    else if (e.name.endsWith(ext)) out.push(p);
  }
  return out.sort();
}

export function findKitRoot(start) {
  let dir = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(dir, 'kit.json'))) return dir;
    const candidate = path.join(dir, 'plugins');
    if (fs.existsSync(candidate)) {
      for (const e of fs.readdirSync(candidate)) {
        if (fs.existsSync(path.join(candidate, e, 'kit.json'))) return path.join(candidate, e);
      }
    }
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export function loadKit(root) {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'kit.json'), 'utf8'));
  const read = (file) => ({ file, ...parseFrontmatter(fs.readFileSync(file, 'utf8')) });
  const skills = walk(path.join(root, 'skills'), '.md').map(read).map((d) => ({
    ...d,
    kind: path.basename(d.file) === 'SKILL.md' ? 'skill' : 'reference',
    slug: path.relative(path.join(root, 'skills'), d.file).replace(/\\/g, '/').replace(/\/SKILL\.md$/, '').replace(/\.md$/, ''),
  }));
  const guides = walk(path.join(root, 'guides'), '.md').map(read).map((d) => ({
    ...d,
    slug: path.relative(path.join(root, 'guides'), d.file).replace(/\\/g, '/').replace(/\.md$/, ''),
  }));
  const issues = walk(path.join(root, 'issues'), '.md').map(read).map((d) => ({
    ...d,
    id: d.data.id || path.basename(d.file, '.md'),
    platform: d.data.platform || 'all',
    stage: d.data.stage || 'all',
    severity: d.data.severity || 'info',
  }));
  return { root, config, skills, guides, issues };
}

export function daysSince(isoDate, now = new Date()) {
  const t = Date.parse(isoDate);
  if (Number.isNaN(t)) return Infinity;
  return Math.floor((now - t) / 86400000);
}

export function selectIssues(kit, { platform, stage } = {}) {
  return kit.issues.filter((i) =>
    (!platform || i.platform === 'all' || i.platform === platform) &&
    (!stage || stage === 'all' || i.stage === 'all' || i.stage === stage));
}

export function firstParagraph(body) {
  const text = body.replace(/^#.*$/gm, '').replace(/^## .*$/gm, '').trim();
  return (text.split(/\n\s*\n/)[0] || '').replace(/\s+/g, ' ').trim();
}
