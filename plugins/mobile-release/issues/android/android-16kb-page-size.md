---
id: android-16kb-page-size
title: Bundles with native code must support 16 KB page sizes
platform: android
stage: prepare
severity: warn
checked: 2026-12-04
source: https://developer.android.com/guide/practices/page-sizes
seen_in: []
---

## Symptom

Play refuses a new app or update that targets Android 15 or later when any native library in it is not 16 KB aligned, even if the app itself compiles no native code. In force since 1 November 2025 (extensions granted on request ran to 31 May 2026).

## Cause

Any `.so` in the bundle, including one pulled in by a library, must be 16 KB aligned.

## Fix

Inspect the release bundle for native libraries and confirm each is 16 KB aligned and stored uncompressed. Current AGP and AndroidX versions do this; old third-party native SDKs may not. Track the next target API deadline as well.
