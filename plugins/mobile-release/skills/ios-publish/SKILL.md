---
name: ios-publish
description: Use when preparing, signing, uploading, TestFlight-testing, submitting or releasing an iOS app on the App Store. Covers App Store Connect fields, screenshots, privacy and age declarations, review submission and release types.
---

# Publish an iOS app

Read `release-checklist` first for the stages and the go-ahead rules, and load
the app's `release/RELEASE.md` (`release-profile` creates it). Run
`mrel preflight ios` from the harness before each stage; it prints the caveats
that apply. Where this file and Apple disagree, Apple wins: re-check the linked
page and file an update request (see the repo's `CONTRIBUTING.md`).

## 1. Prepare

1. Fix and test the increment. Test a narrow iPhone and the largest
   accessibility text size. If the app shares an engine or data repo, record
   that repo's commit too.
2. Set the marketing version and an **unused** build number. In generated
   projects (XcodeGen, Tuist) inspect the *built* Info.plist: a literal value in
   the plist overrides the build setting.
3. Capture current screenshots per display size from real devices or
   simulators. Never stretch one size into another. Record device, pixels and
   SHA-256 in a manifest. Sizes: [screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).
4. Draft listing copy, review notes and privacy/age reasoning in
   `release/<version>/`. Keep the private reviewer contact in an ignored file.

## 2. Sign, archive, upload (TestFlight)

1. Archive to a fresh path. Check the archive's real bundle IDs, versions and
   device families for the app **and every extension / watch app** against
   `RELEASE.md` before exporting.
2. Export a signed IPA and verify it. For a build that must stay internal,
   export with `testFlightInternalTestingOnly` so it can never reach external
   groups or the store.
3. Upload. "Uploaded" is not "ready": wait for processing and read the build
   state back (App Store Connect API `builds`, or TestFlight in the web UI).
4. Assign the processed build to the existing internal group and write concise
   What to Test notes. Adding external testers or a public link is a separate
   go-ahead.

Device checks a simulator does not close: share extensions from a real source
app, VoiceOver, audio, extension memory, offline behaviour. List them as open
until someone runs them on a phone.

## 3. Listing and declarations

Where each field lives: [references/app-store-connect-map.md](references/app-store-connect-map.md).

- **Privacy**: the label follows the native code, SDKs and network calls, not
  the web version. Saving the privacy URL does not publish the label; publish
  it and read it back.
- **Age rating**: answer for bundled content as well as features (a dictionary
  can contain adult words). Apple computes the rating; record what you
  submitted and what Apple returned, separately.
- **Agreements, export compliance, EU DSA trader status**: owner decisions.
  Free pricing does not settle trader status, and trader verification can make
  contact details public. Never accept or attest on the owner's behalf.

## 4. Submit for review (needs go-ahead)

Adding a version to a submission does not send it to Apple. Recheck app,
version, build, screenshots (checksums and order), metadata, reviewer contact,
published privacy, pricing and territories, then submit. API sequence and its
traps: [references/review-submission-api.md](references/review-submission-api.md).

`READY_FOR_REVIEW` is not submitted. `WAITING_FOR_REVIEW` is.

## 5. Release (needs go-ahead)

- `MANUAL`: approval waits for **Release This Version**. Nothing goes live on
  its own.
- `AFTER_APPROVAL`: approval publishes immediately, so submitting is the last
  owner decision.
- Phased release (7 days) is optional and can be paused.

After release, open the real storefront page in each key territory and record
the state. Do not promise a review completion date.

## Credentials

App Store Connect API key: `AuthKey_<KEYID>.p8` plus issuer ID and key ID,
from Users and Access > Integrations. Keep the `.p8` out of git (the harness
`preflight` fails if one is tracked). A key is downloadable once; losing it
means revoking and creating a new one, which is a go-ahead step.

## Harness

The plugin ships `mrel` at `${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs` (Node 18+,
no install). In the app repo:

```bash
node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" preflight ios --stage prepare
node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" caveats ios --stage review
node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" run <step> [--approved-by NAME]
```

Hit a trap that `caveats` did not list? Record it with `mrel learn` before
the session ends. Can't fix something in this kit? `mrel request`.
