---
title: Make another kit
---

# Make another kit

The harness is not tied to mobile. It reads any directory with a `kit.json`,
so the same structure works for another kind of release knowledge. This kit
stays iOS and Android; a new kit is a new repo.

```bash
mrel new ../web-release-kit --name web-release --title "Web Release Kit" --platforms web
cd ../web-release-kit
node plugins/web-release/harness/mrel.mjs check
node plugins/web-release/harness/mrel.mjs build
```

That creates:

```text
.claude-plugin/marketplace.json      one-plugin marketplace
plugins/<name>/
  .claude-plugin/plugin.json
  kit.json                           name, platforms, stages, rules, queue, repo
  skills/<name>-checklist/SKILL.md   the first skill
  guides/_home.md                    the site's home text
  issues/<platform>/                 known issues, one file each
  harness/                           a copy of the engine (mrel)
.github/workflows/kit.yml            check and build on every push
AGENTS.md, README.md, package.json
```

## What each piece is for

| Piece | Read by | Purpose |
|---|---|---|
| `skills/` | Claude Code | The steps, loaded on demand |
| `issues/` | `mrel caveats`, site, `issues.json` | Traps, filtered by platform and stage |
| `guides/` | site | Longer explanations and tips |
| `kit.json` `rules` | `mrel preflight` | Numbers a check depends on |
| `harness/` | people, CI, agents | Checks, gated runs, site build, scaffolding |

## Keeping the engine in step

Each kit carries its own copy of `harness/`, so a kit works on its own. When
the engine improves here, copy `plugins/mobile-release/harness/` over the other
kit's `harness/` (keep its `templates/` out) and run its `check`.
