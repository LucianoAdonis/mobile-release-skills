---
id: ios-demo-credentials-saved
title: Review sign-in typed into App Store Connect may never have been saved
platform: ios
stage: review
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

The owner reports the demo sign-in is in, but the version's App Review Information still holds empty user name and password fields.

## Cause

The fields were typed but the page was not saved. Separately, an App Store Connect write can read back empty for a few seconds after it succeeds.

## Fix

Check the record through the API (`demoAccountName`, `demoAccountPassword`) as filled or empty, never by printing values or screenshotting the page. Read twice, seconds apart, before deciding a write failed. Make the submit script refuse while either field is empty.
