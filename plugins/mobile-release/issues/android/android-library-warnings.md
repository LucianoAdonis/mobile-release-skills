---
id: android-library-warnings
title: Some Play Console warnings point at library code and need no action
platform: android
stage: release
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

After upload, Play warns that the bundle "contains native code" without debug symbols, or recommends against deprecated edge-to-edge calls (`setStatusBarColor` and similar) in obfuscated classes.

## Cause

The native code is an AndroidX library shipped already stripped, so there are no symbols to extract. The edge-to-edge calls are androidx.activity's own version-specific code behind `enableEdgeToEdge()`.

## Fix

Map the named classes through the R8 mapping file before changing anything. If they are library code, record why the warning stays. Turning on `ndk.debugSymbolLevel` would require an NDK on every build machine and package nothing useful. Neither recommendation blocks review.
