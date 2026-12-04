---
id: ios-agreements-block-signing
title: Pending account agreements or key permissions block cloud signing
platform: ios
stage: release
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

Export with `-allowProvisioningUpdates` fails in CI with a permission error or a request to accept an agreement, though the same key worked before.

## Cause

The App Store Connect API key needs access to the app and to cloud-managed distribution signing, and Apple blocks signing while a required agreement is pending. A free app needs the free-app agreement active; the paid-app agreement is not needed.

## Fix

Before a release, confirm in App Store Connect that the free-app agreement is active and the key's role covers cloud signing. Read the run log for Apple's exact message, and have the account holder accept any new agreement.
