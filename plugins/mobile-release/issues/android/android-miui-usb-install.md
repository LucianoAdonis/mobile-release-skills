---
id: android-miui-usb-install
title: Xiaomi phones refuse adb installs without an on-device tap
platform: android
stage: test
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

`adb install` fails with `INSTALL_FAILED_USER_RESTRICTED`, or `adb install -r` hangs.

## Cause

MIUI shows its own "Install via USB" prompt for a new package and refuses after about ten seconds. The settings that lift it need a SIM card. Streamed installs can hang on MIUI. A release-test build with a different application id counts as a new package.

## Fix

Have someone at the phone tap Install, or enable "Install via USB" and "USB debugging (Security settings)". When streamed installs hang, `adb push` the APK to `/data/local/tmp` and run `adb shell pm install -r`. With two devices attached, set `ANDROID_SERIAL`.
