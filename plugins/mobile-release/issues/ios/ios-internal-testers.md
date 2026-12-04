---
id: ios-internal-testers
title: Internal testers are per app and cannot be added through the API
platform: ios
stage: test
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

A build is in the internal group but nobody can install it; adding an existing tester answers "Tester(s) cannot be assigned".

## Cause

Apple keeps one tester record per app, so another app's record cannot be reused. The API cannot add internal testers, and internal testers must be users of the team.

## Fix

Create the internal group by script, then have the owner add testers in App Store Connect (TestFlight, Internal Testing, the group, Testers). Turn on automatic distribution so later builds reach the group. Confirm the group's tester count before announcing a build.
