---
id: android-ci-sdk-platform
title: CI runners may not find the platform package for a new compileSdk
platform: android
stage: release
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

The first CI run fails with "Failed to find package" for `platforms;android-37`.

## Cause

The runner image's command-line tools are older than the build and do not list the new platform. Android also numbers platforms with a minor now: `compileSdk = 37` is the package `platforms;android-37.0`.

## Fix

In a setup script, update `cmdline-tools;latest` first, read `compileSdk` from the build file, then look up the lowest `platforms;android-<major>.<minor>` that `sdkmanager --list` offers and install it. A later `compileSdk` then needs no workflow edit.
