---
name: release-checklist
description: Use at the start of any iOS or Android release task to place the work in a stage, gather evidence, and stop at the steps that need the owner's go-ahead. Platform skills (ios-publish, android-publish) build on it.
---

# Mobile release checklist

Every store release, on either platform, moves through the same four stages.
Most mistakes come from blurring them: calling an upload "released", or
submitting for review because the build happened to be ready.

| Stage | Done when | Evidence to keep |
|---|---|---|
| 1. Prepare | Code tested, version and build number set, screenshots current, listing copy and declarations drafted | A versioned release folder in the app repo |
| 2. Test track | Signed build uploaded, processed by the store, available to testers | Store build state (TestFlight / Play internal or closed track) |
| 3. Review | Listing complete, declarations published, build submitted | The store's submission state, not "button pressed" |
| 4. Public release | Approved version live in the chosen countries | Release state plus the real storefront page |

## Before anything else

1. **Load the app's release profile.** Look for `release/RELEASE.md` (or the
   path the repo's `CLAUDE.md` names). If it is missing, run the
   `release-profile` skill first. Never guess bundle IDs, package names, team
   IDs, keystore locations or store app IDs from another app.
2. **Name the stage the person asked for.** "Prepare the launch" is stage 1.
   "Ship it to testers" is stage 2. Do not drift into a later stage.
3. **List what is already authorised.** A request covers its own stage and
   everything before it, nothing after.
4. **Read the known issues for the stage**:
   `node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" caveats <ios|android> --stage <stage>`.
   Blockers there are not optional reading.

## Steps that need an explicit go-ahead

These cannot be undone, or they publish something. Ask once, naming the app,
version and build, unless the person already asked for exactly this step.

- Submitting a version for App Review or Play review
- Releasing or rolling out to production (including raising a staged rollout)
- Promoting a build to an external or open testing track
- Accepting store agreements, attesting ownership, trader/DSA declarations
- Rotating or revoking a signing key, certificate or upload key
- Deleting store assets, builds or tracks

## Evidence rules

- Record the exact version, build number, commit SHA and artifact path.
- Record each screenshot's device, pixel size and SHA-256.
- Re-read the store after every write. Saved is not published, uploaded is
  not processed, submitted is not approved, approved is not released.
- Keep credentials, private reviewer contacts, keystores, `.p8` keys and raw
  API dumps out of the repo. Store sanitised receipts only (IDs, states, times).

## Version numbers

| | iOS | Android |
|---|---|---|
| User-facing | `CFBundleShortVersionString` (marketing version) | `versionName` |
| Must strictly increase per upload | `CFBundleVersion` (build) | `versionCode` |

A build number the store has already seen is rejected even if that upload
failed processing. Pick an unused one rather than reusing.

## Closing a stage

Write a short status in the release folder: stage reached, store states read
back, what is still open (device checks, owner decisions), and the next stage's
first step. That note is what the next session reads.

If something went wrong that a future release would hit too, record it with
`mrel learn` so the next agent gets it in `caveats`.
