---
name: release-profile
description: Use when an app repo has no release/RELEASE.md, or its release facts (bundle ID, package name, signing, store IDs, secrets locations) are scattered or missing. Creates or updates the per-repo release profile the other mobile release skills read.
---

# Release profile

The shared skills hold the *how*. Each app repo holds its own *facts* in one
file, `release/RELEASE.md`, so a fresh session never has to rediscover them.
This is the fix for "the instructions were in another repo".

## Create or refresh it

1. Run `node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" init --platform <ios|android>`
   in the app repo. It copies `templates/RELEASE.md` to `release/RELEASE.md`,
   writes `release/harness.json` and ignores secret patterns. It keeps
   existing files; fill only their gaps.
2. Fill every field **from the code and the stores**, never from memory or
   another app:
   - iOS: bundle ID and extension IDs from the Xcode targets (or
     `project.yml` / `Project.swift`), team ID from the signing settings,
     marketing version and build from the built Info.plist (literal plist
     values can override build settings).
   - Android: `applicationId`, `versionCode`, `versionName`, `minSdk`,
     `targetSdk` from `app/build.gradle(.kts)`; signing config name and where
     it reads its properties from.
   - Store IDs (App Store Connect app ID, Play package listing) from the store,
     if the person can give them or an API read shows them.
3. Write `TODO(owner)` for anything you could not verify. Do not invent a
   value that looks plausible.
4. Record **where** secrets live (path, keychain item, CI secret name), never
   the secrets themselves. Make sure those paths are in `.gitignore`.
5. Add one line to the repo's `CLAUDE.md`:
   `Release facts: release/RELEASE.md. Release steps: the mobile-release plugin.`

## Keep it true

- Update it in the same change that alters a bundle ID, package name, signing
  setup, CI secret or release type.
- Each release gets its own dated folder under `release/<version>/` for listing
  copy, screenshot manifest, review notes and receipts. `RELEASE.md` holds only
  facts that outlive a single version.
