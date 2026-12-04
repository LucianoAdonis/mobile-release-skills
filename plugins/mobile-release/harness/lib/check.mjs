// Validates a kit: skill frontmatter, issue frontmatter, duplicates, stale
// entries and the em dash rule. Returns { errors, warnings }.
import fs from 'node:fs';
import path from 'node:path';
import { daysSince } from './kit.mjs';

const EM_DASH = String.fromCharCode(0x2014);
const SEVERITIES = ['blocker', 'warn', 'info'];

export function checkKit(kit) {
  const errors = [];
  const warnings = [];
  const rel = (f) => path.relative(kit.root, f);
  const platforms = [...kit.config.platforms, 'all'];
  const stages = [...kit.config.stages, 'all'];

  for (const s of kit.skills.filter((x) => x.kind === 'skill')) {
    const dir = path.basename(path.dirname(s.file));
    if (!s.data.name) errors.push(`${rel(s.file)}: missing name`);
    else if (s.data.name !== dir) errors.push(`${rel(s.file)}: name "${s.data.name}" does not match its folder "${dir}"`);
    if (!s.data.description) errors.push(`${rel(s.file)}: missing description`);
    else if (s.data.description.length > 1024) errors.push(`${rel(s.file)}: description over 1024 characters`);
  }

  const seen = new Map();
  for (const i of kit.issues) {
    const where = rel(i.file);
    if (where.split(path.sep).includes('_staging')) continue;
    if (seen.has(i.id)) errors.push(`${where}: duplicate id "${i.id}" (also ${seen.get(i.id)})`);
    seen.set(i.id, where);
    if (path.basename(i.file, '.md') !== i.id) errors.push(`${where}: id "${i.id}" does not match the file name`);
    if (!i.data.title) errors.push(`${where}: missing title`);
    if (!platforms.includes(i.platform)) errors.push(`${where}: platform "${i.platform}" not in ${platforms.join(', ')}`);
    if (path.basename(path.dirname(i.file)) !== i.platform) errors.push(`${where}: lives outside issues/${i.platform}/`);
    if (!stages.includes(i.stage)) errors.push(`${where}: stage "${i.stage}" not in ${stages.join(', ')}`);
    if (!SEVERITIES.includes(i.severity)) errors.push(`${where}: severity "${i.severity}" not in ${SEVERITIES.join(', ')}`);
    if (!i.data.checked || Number.isNaN(Date.parse(i.data.checked))) errors.push(`${where}: checked must be a YYYY-MM-DD date`);
    else if (daysSince(i.data.checked) > (kit.config.staleAfterDays || 180)) warnings.push(`${where}: last checked ${i.data.checked}, re-verify it`);
    if (i.data.source && !/^https:\/\//.test(i.data.source)) warnings.push(`${where}: source is not an https URL`);
    if (!i.body.trim()) errors.push(`${where}: empty body`);
  }

  const files = [...kit.skills, ...kit.guides, ...kit.issues].map((d) => d.file);
  for (const f of files) {
    if (fs.readFileSync(f, 'utf8').includes(EM_DASH)) errors.push(`${rel(f)}: contains an em dash; use a colon, comma, full stop or parentheses`);
  }
  // Public-safety lint: the kit is meant to be shared, so private details fail.
  const LEAKS = [
    [/^evidence:/m, 'an evidence field (keep private-repo evidence out of the kit)'],
    [/[\w.+-]+@[\w-]+\.[\w.]+/, 'an email address'],
    [/\+\d[\d ]{8,}\d/, 'a phone number'],
    [/\b(?:com|org|net|io|cl|dev)\.[a-z0-9-]+\.[a-z0-9.-]+\b/i, 'a bundle ID or application ID'],
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key'],
    [/\brk_[A-Za-z0-9]{8,}/, 'a Ruche key'],
  ];
  for (const i of kit.issues) {
    const text = fs.readFileSync(i.file, 'utf8');
    for (const [re, what] of LEAKS) if (re.test(text)) errors.push(`${rel(i.file)}: contains ${what}`);
  }
  return { errors, warnings };
}
