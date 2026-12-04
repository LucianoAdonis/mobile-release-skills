---
id: ios-internal-only-export
title: Mark experimental builds internal-only in the export, not by promise
platform: ios
stage: test
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

A build carrying a feature that is not cleared for outside users (sensitive data, debug panels) could be added to an external group or selected for the App Store.

## Cause

"Internal only" was a team rule, and nothing in the build enforced it.

## Fix

Export such builds with `testFlightInternalTestingOnly` set to true in the export options plist. Apple then refuses to add the build to an external TestFlight group or the App Store. Make the release tooling carry the flag from the build's config and refuse to select such a build for a version.
