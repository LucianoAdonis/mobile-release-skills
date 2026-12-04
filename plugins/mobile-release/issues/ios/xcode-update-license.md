---
id: xcode-update-license
title: An Xcode update blocks builds until the licence is accepted again
platform: ios
stage: prepare
severity: info
checked: 2026-10-28
---

## Symptom

`xcodebuild` fails right after Xcode updates itself.

## Fix

Run `sudo xcodebuild -license accept` once after each update. It needs the
machine owner's password, so a CI or agent run cannot do it alone.
