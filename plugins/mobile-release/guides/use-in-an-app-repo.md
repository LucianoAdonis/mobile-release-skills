---
title: Use it in an app repo
---

# Use it in an app repo

## 1. Install the plugin in Claude Code

```text
/plugin marketplace add LucianoAdonis/mobile-release-skills
/plugin install mobile-release@mobile-release-skills
```

The skills then load in every repo:
`release-checklist`, `release-profile`, `ios-publish`, `android-publish`.

To pin the plugin for everyone working on one app, add it to that repo's
`.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "mobile-release-skills": { "source": { "source": "github", "repo": "LucianoAdonis/mobile-release-skills" } }
  },
  "enabledPlugins": { "mobile-release@mobile-release-skills": true }
}
```

## 2. Get the harness

Inside Claude Code the harness ships with the plugin at
`${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs`. Outside it, clone the repo once and
alias it:

```bash
git clone https://github.com/LucianoAdonis/mobile-release-skills.git ~/src/mobile-release-skills
alias mrel="node ~/src/mobile-release-skills/plugins/mobile-release/harness/mrel.mjs"
```

Node 18 or newer, nothing to install.

## 3. Add the release profile

```bash
cd your-app
mrel init --platform ios        # or android
```

This writes `release/RELEASE.md` (facts), `release/harness.json` (your
commands, tagged by stage) and adds secret patterns to `.gitignore`. Fill the
profile from the code; the `release-profile` skill does it with you.

## 4. Before every stage

```bash
mrel preflight android --stage test
mrel run upload-internal
mrel run promote-production --approved-by "L"   # irreversible steps only
```

`preflight` checks the profile, tracked secrets, screenshot manifests, version
numbers against your history and platform rules, then prints the known issues
for that stage. `run` does the same, runs your command and logs it to
`release/runs.jsonl`.

## 5. When something bites

- New trap: `mrel learn "<title>" --platform ios --stage review --seen-in your-app`, fill it in, open a PR here.
- Wrong or missing and you cannot fix it: `mrel request "<title>" --brief "..."`.
