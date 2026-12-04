---
id: ios-privacy-manifest-reasons
title: Required-reason APIs must be declared in the privacy manifest
platform: ios
stage: prepare
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

Apple flags an upload for a missing privacy manifest reason after a new feature starts using an API such as UserDefaults or disk space.

## Cause

Common APIs (UserDefaults, file timestamps, disk space, system boot time) need a declared reason in `PrivacyInfo.xcprivacy`, for the app and each extension.

## Fix

Keep a privacy manifest in every bundle with tracking, collected data and API reasons (for example UserDefaults `CA92.1`). Make the release check script require each reason the code uses, so a new API use fails the archive instead of the upload.
