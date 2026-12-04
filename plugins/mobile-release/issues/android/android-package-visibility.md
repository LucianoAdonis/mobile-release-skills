---
id: android-package-visibility
title: Use a named queries list, not QUERY_ALL_PACKAGES
platform: android
stage: review
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

An installed app reads as "not installed", or the build needs a permissions declaration form for broad package visibility.

## Cause

From Android 11 a package is invisible unless named in `<queries>` or matched by an intent filter there. `QUERY_ALL_PACKAGES` is restricted on Play and needs a declaration.

## Fix

List every package the code looks up in `<queries>` (plus intent filters for roles such as SMS or keyboard apps). Keep that list in step with the code. Installed app names are personal data for Play, so say in the app, listing and privacy policy which ones are read.
