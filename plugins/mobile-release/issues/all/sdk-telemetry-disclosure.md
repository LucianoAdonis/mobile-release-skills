---
id: sdk-telemetry-disclosure
title: Bundled SDKs can send data that the privacy answers must declare
platform: all
stage: review
severity: warn
checked: 2026-12-04
source: https://developers.google.com/ml-kit/android-data-disclosure
seen_in: []
---

## Symptom

The Data safety form or privacy label says "no data collected", yet an SDK in the app reports device info, app version, an installation id and error codes to its vendor.

## Cause

Some on-device SDKs (ML Kit with a bundled model, for example) still send usage metrics, and their init providers start them at app launch, before the feature is used.

## Fix

Read each SDK's data disclosure page and declare what it sends, scoped to the feature that uses it. Start the SDK lazily (remove its init provider, initialise on first use) so nothing is sent for users who never use that feature. Update the listing, the in-app text and the privacy policy in the same change.
