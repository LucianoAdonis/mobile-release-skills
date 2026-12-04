---
id: ios-unsigned-archive
title: Without a registered device, archive unsigned and let the export sign
platform: ios
stage: release
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

Automatic signing fails at archive time on a team with no registered device, or the App Store export drops the App Group from the signed app.

## Cause

Automatic signing at archive needs a development profile, which needs a registered device. An unsigned archive carries no entitlements, so the export has nothing to keep.

## Fix

Archive unsigned, sign each bundle ad hoc with its entitlements, then export with cloud-managed distribution signing through an App Store Connect API key. After export, verify the App Group (and other entitlements) on every signed bundle, that no DEBUG code remains, and that no key or certificate is inside the app.
