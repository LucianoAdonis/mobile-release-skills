---
id: android-account-public-permanent
title: Some Play Console choices are public or permanent
platform: android
stage: prepare
severity: warn
checked: 2026-12-04
source: https://support.google.com/googleplay/android-developer/answer/17594752
seen_in: []
---

## Symptom

A personal email or legal name appears on the store page, or a free app cannot later be made paid.

## Cause

Play shows the account holder's legal name, country and developer email. Free is permanent for an app, and the application id is fixed once published. Every account must declare trader or non-trader status regardless of where apps are distributed (existing accounts by 2027-02-01), with a separate per-app confirmation under App content.

## Fix

Use a contact address meant to be public. Decide free or paid and the application id before creating the app. Keep the application id neutral so a display name change never touches it. Record the trader decision as the owner's.
