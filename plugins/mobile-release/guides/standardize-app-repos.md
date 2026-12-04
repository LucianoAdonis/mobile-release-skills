---
title: Standardize app repos
---

# Standardize app repos

What a survey of nine real iOS and Android app repos showed (December 2026),
and what each repo should converge on. Most of the pain came from the same
facts living in three places, each a little out of date.

## What we found

- No repo used fastlane. iOS repos used XcodeGen plus Makefile verbs and a
  small App Store Connect toolkit; Android repos used Makefile verbs, a
  `store/` folder for the listing and a release script.
- Two of nine repos had no CI at all.
- Release facts (IDs, signing, defaults, history) were spread across
  `CLAUDE.md`, a release doc and per-version notes.
- One repo read its App Store Connect key from another app's folder.
- The same verb meant different things across repos (`make bundle` built a
  JS bundle in one Android repo and an AAB in another).

## Converge on

1. **One profile per repo**, `release/RELEASE.md` (`mrel init`): identity,
   signing locations, release defaults, testing tracks, commands, history.
2. **One folder per release**, `release/<version>-<build>/`: listing copy,
   screenshot manifest, store answers, sanitized receipts. Both platforms.
3. **One version source and one release script contract**: refuse a dirty
   tree and a non-increasing build, raise every version field, test, commit,
   tag, never push on its own.
4. **The same verbs**: `test`, `archive` or `aab`, `upload`, `beta-status`,
   declared as steps in `release/harness.json` so `mrel run` can gate them.
5. **A CI baseline**: tests and a release build on every push, and a release
   workflow that can be rehearsed before the first real tag.
6. **Store answers as files**: data safety, App Privacy, age rating, content
   rights, checked against the code each release.
7. **Credentials by reference**: one shared key location outside every repo,
   named in the profile, never copied between apps.
