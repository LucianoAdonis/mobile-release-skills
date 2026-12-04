---
id: ios-one-version-in-review
title: App Store Connect takes one version at a time
platform: ios
stage: release
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

The next version cannot be created or sent to review while the previous one waits; a submission script adds the version to a stale draft submission and stops.

## Cause

Apple keeps one version in review per platform, and the next version can be created only after the previous is released. A new version starts with copies of the last version's screenshots.

## Fix

Upload interim builds as TestFlight-only increments while the current version waits. Make the submit step refuse when another version is waiting or a draft submission holds something else. Replace the copied screenshots deliberately for the new version.
