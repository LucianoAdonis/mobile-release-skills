---
id: ios-oldest-os-runtime
title: Test the deployment target's oldest iOS; its simulator installs only from Xcode
platform: ios
stage: test
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

A build that passes on the newest iOS crashes on the oldest supported one (a lazy layout at large text sizes ended the app every time). The CLI answers "not available for download" for the older runtime.

## Cause

Only the newest simulator runtime is installed by default. Xcode 27's `xcodebuild -downloadPlatform` fails for runtimes older than iOS 26.

## Fix

Install the oldest runtime from Xcode, Settings, Components, and keep a simulator on it. Run the UI tests and the largest text sizes there before each version. Budget about 21 GB of disk. A killed download keeps going in a daemon: `xcrun simctl runtime scan-and-mount`, then `xcrun simctl runtime delete <id>`.
