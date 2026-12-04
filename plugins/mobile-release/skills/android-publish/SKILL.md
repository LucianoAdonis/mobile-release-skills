---
name: android-publish
description: Use when preparing, signing, uploading, testing, submitting or rolling out an Android app on Google Play. Covers Play App Signing and upload keys, AAB builds, testing tracks, the new-account closed-testing rule, Play Console declarations and staged rollouts.
---

# Publish an Android app

Read `release-checklist` first for the stages and the go-ahead rules, and load
the app's `release/RELEASE.md` (`release-profile` creates it). Run
`mrel preflight android` from the harness before each stage; it checks the
current target-SDK rule and prints the caveats. Where this file and Google
disagree, Google wins: re-check the linked page and file an update request.

## 1. Prepare

1. Fix and test the increment on a small phone, a large screen if supported,
   and the largest font scale.
2. Bump `versionCode` (must exceed every code Play has seen on any track) and
   set `versionName`.
3. Check `targetSdk` against Play's current requirement. As of the check date
   in `harness/caveats.json`, new apps and updates must target Android 16
   (API 36) from 31 August 2026; Wear OS, TV and Automotive have their own
   floors. Source: [target API requirement](https://support.google.com/googleplay/android-developer/answer/11926878).
4. Capture screenshots per form factor you list (phone, 7" and 10" tablet,
   Wear, TV). Record pixels and SHA-256 in a manifest.
5. Draft listing copy, release notes and declaration answers in
   `release/<version>/`.

## 2. Sign and build

Play App Signing is mandatory for new apps, which ship as Android App Bundles
(`.aab`). Two keys exist and are easy to confuse:

| Key | Who holds it | If lost |
|---|---|---|
| App signing key | Google (Play App Signing) | Google keeps it; you cannot lose it |
| Upload key | You (`upload-keystore.jks`) | Request an upload key reset in Play Console; a go-ahead step |

- Keep the keystore and its passwords out of git. Read them from
  `keystore.properties` (ignored) or CI secrets. The harness fails if a
  `.jks` / `.keystore` is tracked.
- Build with `./gradlew bundleRelease`. Verify the bundle's `applicationId`,
  `versionCode` and signing certificate before upload
  (`bundletool dump manifest`, `jarsigner -verify`).
- R8/ProGuard: upload the `mapping.txt` with the bundle so crash reports are
  readable.

Details: [references/signing.md](references/signing.md).

## 3. Testing tracks

| Track | Who | Review |
|---|---|---|
| Internal | Up to 100 named testers | Fast, light |
| Closed | Email lists / Google Groups | Reviewed |
| Open | Anyone who joins | Reviewed, public listing |
| Production | Everyone in chosen countries | Reviewed |

**New personal developer accounts** (created after 13 November 2023) must run a
closed test with at least 12 opted-in testers for 14 consecutive days before
they can apply for production access. Plan this into the first launch; it is
two weeks you cannot compress. Source: [app testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465).
Organization accounts are exempt; check `RELEASE.md` for the account type.

## 4. Play Console declarations

All are required before the first production release, and most must be
re-confirmed when the app changes. Where each lives:
[references/play-console-map.md](references/play-console-map.md).

- **Data safety**: follows the app's code *and* every SDK. Must match the
  privacy policy URL.
- **Content rating** (IARC questionnaire), **target audience and content**,
  **ads**, **app access** (give reviewers working credentials if there is a
  login), **government / financial / health** declarations when relevant.
- **Developer identity verification** and account details: owner decisions.

## 5. Release (needs go-ahead)

1. Create the release on the target track, attach the bundle, add release
   notes per language.
2. With **managed publishing** on, approval does not publish; you press
   Publish. Without it, approved changes go live automatically, so sending for
   review is the last owner decision.
3. Production uses a **staged rollout** percentage. Start low, watch Android
   vitals (crash and ANR rates) and raise it. Halting is possible; rolling a
   `versionCode` back is not, so a fix ships as a new, higher code.
4. Read back the track state and open the real Play listing.

API route (Google Play Developer API, `androidpublisher` v3): create an
**edit**, upload the bundle, update the track, **commit** the edit. Nothing
happens until the commit, and an uncommitted edit expires. Use a service
account granted access in Play Console > Users and permissions; keep its JSON
key out of git.

## Harness

The plugin ships `mrel` at `${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs` (Node 18+,
no install). In the app repo:

```bash
node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" preflight android --stage prepare
node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" caveats android --stage review
node "${CLAUDE_PLUGIN_ROOT}/harness/mrel.mjs" run <step> [--approved-by NAME]
```

Hit a trap that `caveats` did not list? Record it with `mrel learn` before
the session ends. Can't fix something in this kit? `mrel request`.
