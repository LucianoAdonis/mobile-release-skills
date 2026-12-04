---
id: ios-export-compliance-plist
title: Answer export compliance in Info.plist to skip the per-build question
platform: ios
stage: release
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

Each processed build waits on a "Missing Compliance" export question before testers can get it.

## Cause

Apple asks about encryption for every build unless the app declares it.

## Fix

Set `ITSAppUsesNonExemptEncryption` in Info.plist to the truthful value (false only when the app uses no non-exempt encryption) and check it in the release script. A build then needs no manual answer.
