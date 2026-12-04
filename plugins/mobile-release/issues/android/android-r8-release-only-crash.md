---
id: android-r8-release-only-crash
title: The shrunk release build can fail where the debug build works
platform: android
stage: test
severity: blocker
checked: 2026-12-04
seen_in: []
---

## Symptom

A feature that works in debug throws in the release build, for example `NoSuchMethodException` from a library's registrars when an ML Kit scan starts.

## Cause

R8 removes or renames classes that a library loads by reflection, and only the minified build runs R8.

## Fix

Install and drive a release-configured build (R8 on, debug-signed, separate application id suffix) on an emulator and a phone before each upload. Add keep rules in `proguard-rules.pro` for what fails. Build the shrunk variant in CI on every push so R8 breakage is found before a release needs it.
