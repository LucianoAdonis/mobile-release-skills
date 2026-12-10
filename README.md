# Mobile Release Kit

Docs site: https://lucianoadonis.github.io/mobile-release-skills/

Publishing knowledge for iOS and Android apps, kept in one place instead of in
each app repo. It is three things at once:

- **A Claude Code plugin** with four skills: `release-checklist`,
  `release-profile`, `ios-publish`, `android-publish`.
- **A harness**, `mrel`, that checks an app repo before each stage, prints the
  known issues for that stage, refuses irreversible steps without a named
  approver, and logs every run.
- **A docs site** built from the same files: guides, skills, and a filterable
  list of known issues, plus `issues.json` for other tools.

Every known issue is one Markdown file with a platform, a stage, a severity
and the date it was last checked. Agents read them before a stage and add new
ones when they hit something, so the next agent does not.

## Quick start

```text
/plugin marketplace add LucianoAdonis/mobile-release-skills
/plugin install mobile-release@mobile-release-skills
```

In an app repo (Node 18+, nothing to install):

```bash
alias mrel="node /path/to/mobile-release-skills/plugins/mobile-release/harness/mrel.mjs"
mrel init --platform android          # release/RELEASE.md, release/harness.json, .gitignore
mrel preflight android --stage test   # checks plus the caveats for the stage
mrel run upload-internal              # your command, gated and logged
mrel run promote-production --approved-by "L"
```

Full walkthrough: [Use it in an app repo](plugins/mobile-release/guides/use-in-an-app-repo.md).

## What `mrel` checks

| Check | Fails when |
|---|---|
| Release profile | `release/RELEASE.md` is missing (warns on TODOs) |
| Secrets | A `.p8`, keystore, `keystore.properties`, service-account JSON or `.env` is tracked |
| Screenshots | A manifest entry is missing, or its checksum or PNG size differs |
| Android | `targetSdk` is below Play's floor in `kit.json` `rules`; `versionCode` is not above the history |
| iOS | Build number not above the history; warns when targets disagree or Info.plist hard-codes versions |
| Irreversible steps | No `--approved-by` |

## Commands

```text
mrel init | preflight | caveats | run | learn | request     in an app repo
mrel check | build | new | doctor                           in a kit repo
```

`mrel help` explains each. `mrel new` scaffolds another kit with the same
shape, the way `mkdocs new` starts a docs project: see
[Make another kit](plugins/mobile-release/guides/framework.md).

## Docs site

```bash
npm run build    # into site/
npm run serve    # http://localhost:8960
```

CI builds it on every push and deploys `main` to GitHub Pages.

## Keeping it right

- [Reusable patterns](plugins/mobile-release/guides/patterns.md): the ideas
  under the kit, for other tools to copy.
- [Contribute and the queue](plugins/mobile-release/guides/contribute-and-queue.md):
  `mrel learn` for a new trap, `mrel request` for something you cannot fix
  (Ruche queue `mobile-release`, or a GitHub issue), and human-only items that
  need a login, a device or an owner decision.
- Agents: read [AGENTS.md](AGENTS.md) first.

```bash
npm test && npm run check
```
