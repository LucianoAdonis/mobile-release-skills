// Builds a static docs site from a kit: home, guides, skills (and their
// references), and a filterable known-issues index. Also writes issues.json,
// a machine-readable copy for agents and other tools.
import fs from 'node:fs';
import path from 'node:path';
import { render, inline } from './markdown.mjs';
import { daysSince, firstParagraph } from './kit.mjs';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SEV = { blocker: 0, warn: 1, info: 2 };

const CSS = `
:root{--bg:#0f1115;--panel:#161a21;--line:#262c36;--text:#e6e8ec;--muted:#9aa3b2;--accent:#6ea8fe;--warn:#f2b84b;--fail:#ff6b6b;--ok:#4cc38a}
@media (prefers-color-scheme: light){:root{--bg:#fbfbfc;--panel:#fff;--line:#e3e6eb;--text:#1b1f27;--muted:#5d6675;--accent:#2457c5;--warn:#9a6400;--fail:#c0392b;--ok:#1f8a5b}}
*{box-sizing:border-box}html{font-size:16px}body{margin:0;background:var(--bg);color:var(--text);font:1rem/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--accent)}code{font:.9em ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--panel);border:1px solid var(--line);border-radius:4px;padding:0 .3em}
pre{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:1rem;overflow:auto}pre code{border:0;padding:0;background:none}
.wrap{display:grid;grid-template-columns:240px minmax(0,1fr);min-height:100vh}
nav{border-right:1px solid var(--line);padding:1.5rem 1rem;position:sticky;top:0;height:100vh;overflow:auto;background:var(--panel)}
nav h1{font-size:1rem;margin:0 0 .25rem}nav p{color:var(--muted);font-size:.8rem;margin:0 0 1rem}
nav h2{font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:1.25rem 0 .4rem}
nav a{display:block;padding:.2rem .4rem;border-radius:4px;text-decoration:none;color:var(--text);font-size:.9rem}nav a:hover,nav a[aria-current]{background:var(--line)}
main{padding:2rem 3rem;max-width:880px}h1,h2,h3{line-height:1.25}h2{margin-top:2rem;border-bottom:1px solid var(--line);padding-bottom:.3rem}
.table{overflow:auto}table{border-collapse:collapse;width:100%;font-size:.92rem}th,td{border:1px solid var(--line);padding:.4rem .6rem;text-align:left;vertical-align:top}th{background:var(--panel)}
blockquote{margin:1rem 0;padding:.5rem 1rem;border-left:3px solid var(--accent);background:var(--panel)}
.meta{color:var(--muted);font-size:.85rem}.tag{display:inline-block;font-size:.72rem;padding:.05rem .45rem;border-radius:999px;border:1px solid var(--line);margin-right:.3rem;color:var(--muted)}
.sev-blocker{color:var(--fail);border-color:var(--fail)}.sev-warn{color:var(--warn);border-color:var(--warn)}.stale{color:var(--warn)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.8rem}.card{border:1px solid var(--line);border-radius:8px;padding:.8rem 1rem;background:var(--panel)}.card h3{margin:.2rem 0 .4rem;font-size:1rem}
.filters{display:flex;gap:.5rem;flex-wrap:wrap;margin:1rem 0}.filters select,.filters input{background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:6px;padding:.35rem .5rem;font:inherit}
.issue{border:1px solid var(--line);border-radius:8px;padding:.7rem 1rem;margin:.6rem 0;background:var(--panel)}.issue h3{margin:.1rem 0 .3rem;font-size:1rem}
@media (max-width:760px){.wrap{grid-template-columns:1fr}nav{position:static;height:auto;border-right:0;border-bottom:1px solid var(--line)}main{padding:1.25rem}}
`;

const FILTER_JS = `
const q=document.getElementById('q'),p=document.getElementById('platform'),s=document.getElementById('stage'),v=document.getElementById('severity');
function apply(){const t=q.value.toLowerCase();let n=0;for(const el of document.querySelectorAll('.issue')){const ok=(!p.value||el.dataset.platform===p.value||el.dataset.platform==='all')&&(!s.value||el.dataset.stage===s.value||el.dataset.stage==='all')&&(!v.value||el.dataset.severity===v.value)&&(!t||el.textContent.toLowerCase().includes(t));el.hidden=!ok;if(ok)n++}document.getElementById('count').textContent=n+' shown'}
for(const el of [q,p,s,v])el.addEventListener('input',apply);apply();
`;

function page({ kit, title, body, current, depth }) {
  const up = '../'.repeat(depth);
  const link = (href, label) => `<a href="${up}${href}"${href === current ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  const skills = kit.skills.filter((s) => s.kind === 'skill');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · ${esc(kit.config.title)}</title><meta name="description" content="${esc(kit.config.tagline)}">
<link rel="stylesheet" href="${up}style.css"></head>
<body><div class="wrap"><nav aria-label="Site">
<h1><a href="${up}index.html" style="text-decoration:none;color:inherit">${esc(kit.config.title)}</a></h1><p>${esc(kit.config.tagline)}</p>
<h2>Start</h2>${link('index.html', 'Overview')}${link('issues/index.html', `Known issues (${kit.issues.length})`)}
${kit.guides.some((g) => !g.slug.startsWith('_')) ? '<h2>Guides</h2>' + kit.guides.filter((g) => !g.slug.startsWith('_')).map((g) => link(`guides/${g.slug}.html`, g.data.title || g.slug)).join('') : ''}
<h2>Skills</h2>${skills.map((s) => link(`skills/${s.slug}.html`, s.data.name || s.slug)).join('')}
${kit.config.repo ? `<h2>Source</h2><a href="${esc(kit.config.repo)}">Repository</a>` : ''}
</nav><main>${body}</main></div></body></html>`;
}

function fixLinks(fromSlug) {
  // Rewrites relative .md links to the .html pages the site emits.
  return (url) => {
    if (/^[a-z]+:|^#/.test(url)) return url;
    return url.replace(/SKILL\.md$/, '').replace(/\.md(#|$)/, '.html$1');
  };
}

export function issueCard(kit, i, depth) {
  const stale = daysSince(i.data.checked) > (kit.config.staleAfterDays || 180);
  return `<article class="issue" data-platform="${esc(i.platform)}" data-stage="${esc(i.stage)}" data-severity="${esc(i.severity)}">
<h3><a href="${'../'.repeat(depth)}issues/${esc(i.id)}.html">${esc(i.data.title || i.id)}</a></h3>
<span class="tag">${esc(i.platform)}</span><span class="tag">${esc(i.stage)}</span><span class="tag sev-${esc(i.severity)}">${esc(i.severity)}</span>
<span class="meta${stale ? ' stale' : ''}">checked ${esc(i.data.checked || 'never')}${stale ? ' (re-verify)' : ''}</span>
<p>${inline(firstParagraph(i.body).slice(0, 280))}</p></article>`;
}

export function buildSite(kit, outDir) {
  fs.rmSync(outDir, { recursive: true, force: true });
  const write = (rel, html) => {
    const p = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, html);
  };
  write('style.css', CSS);
  write('.nojekyll', '');

  const skills = kit.skills.filter((s) => s.kind === 'skill');
  const readme = fs.existsSync(path.join(kit.root, 'guides', '_home.md'))
    ? fs.readFileSync(path.join(kit.root, 'guides', '_home.md'), 'utf8') : '';
  const blockers = kit.issues.filter((i) => i.severity === 'blocker');
  const home = `<h1>${esc(kit.config.title)}</h1><p>${esc(kit.config.tagline)}</p>
${render(readme).html}
<h2>Skills</h2><div class="cards">${skills.map((s) => `<div class="card"><h3><a href="skills/${esc(s.slug)}.html">${esc(s.data.name || s.slug)}</a></h3><p class="meta">${esc(s.data.description || '')}</p></div>`).join('')}</div>
<h2>Blockers to know before you start</h2>${blockers.map((i) => issueCard(kit, i, 0)).join('') || '<p>None recorded.</p>'}`;
  write('index.html', page({ kit, title: 'Overview', body: home, current: 'index.html', depth: 0 }));

  for (const g of kit.guides.filter((g) => !g.slug.startsWith('_'))) {
    const r = render(g.body, { linkFix: fixLinks(g.slug) });
    write(`guides/${g.slug}.html`, page({ kit, title: g.data.title || g.slug, body: r.html, current: `guides/${g.slug}.html`, depth: 1 }));
  }
  for (const s of kit.skills) {
    const depth = s.slug.split('/').length;
    const related = kit.skills.filter((r) => r.kind === 'reference' && r.slug.startsWith(s.slug + '/'));
    const r = render(s.body, { linkFix: fixLinks(s.slug) });
    const head = s.kind === 'skill' ? `<p class="meta">Skill <code>${esc(s.data.name)}</code>: ${esc(s.data.description || '')}</p>` : '';
    const refs = related.length ? `<h2>References</h2><ul>${related.map((x) => `<li><a href="${esc(x.slug.split('/').slice(1).join('/'))}.html">${esc(x.slug.split('/').pop())}</a></li>`).join('')}</ul>` : '';
    write(`skills/${s.slug}.html`, page({ kit, title: s.data.name || s.slug, body: head + r.html + refs, current: `skills/${s.slug}.html`, depth }));
  }

  const opts = (vals) => vals.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  const issuesBody = `<h1>Known issues</h1>
<p>Traps someone already hit while publishing. Agents read these before a stage (<code>mrel caveats</code>) and add new ones when they hit something (<code>mrel learn</code>).</p>
<div class="filters" role="search"><input id="q" type="search" placeholder="Search" aria-label="Search issues">
<select id="platform" aria-label="Platform"><option value="">All platforms</option>${opts(kit.config.platforms)}</select>
<select id="stage" aria-label="Stage"><option value="">All stages</option>${opts(kit.config.stages)}</select>
<select id="severity" aria-label="Severity"><option value="">Any severity</option>${opts(['blocker', 'warn', 'info'])}</select>
<span id="count" class="meta" aria-live="polite"></span></div>
${[...kit.issues].sort((a, b) => SEV[a.severity] - SEV[b.severity] || a.platform.localeCompare(b.platform)).map((i) => issueCard(kit, i, 1)).join('')}
<script>${FILTER_JS}</script>`;
  write('issues/index.html', page({ kit, title: 'Known issues', body: issuesBody, current: 'issues/index.html', depth: 1 }));
  for (const i of kit.issues) {
    const meta = `<p><span class="tag">${esc(i.platform)}</span><span class="tag">${esc(i.stage)}</span><span class="tag sev-${esc(i.severity)}">${esc(i.severity)}</span>
<span class="meta">checked ${esc(i.data.checked || 'never')}${i.data.seen_in?.length ? ` · seen in ${esc([].concat(i.data.seen_in).join(', '))}` : ''}</span></p>
${i.data.source ? `<p class="meta">Source: <a href="${esc(i.data.source)}">${esc(i.data.source)}</a></p>` : ''}`;
    write(`issues/${i.id}.html`, page({ kit, title: i.data.title || i.id, body: `<h1>${esc(i.data.title || i.id)}</h1>${meta}${render(i.body).html}`, current: 'issues/index.html', depth: 1 }));
  }

  write('issues.json', JSON.stringify({
    schema: 'mrel-issues/1',
    kit: kit.config.name,
    issues: kit.issues.map((i) => ({ id: i.id, title: i.data.title, platform: i.platform, stage: i.stage, severity: i.severity, checked: i.data.checked, source: i.data.source || null, seen_in: [].concat(i.data.seen_in || []), summary: firstParagraph(i.body) })),
  }, null, 2));
  return { pages: 2 + kit.guides.length + kit.skills.length + kit.issues.length };
}
