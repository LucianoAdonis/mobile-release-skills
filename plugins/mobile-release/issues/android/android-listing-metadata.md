---
id: android-listing-metadata
title: Field labels or brand lists in the description trigger a Metadata rejection
platform: android
stage: review
severity: blocker
checked: 2026-12-04
seen_in: []
---

## Symptom

Play rejects the listing under its Metadata policy ("lack of clarity"), quoting the full description field.

## Cause

The listing was generated as one file with labelled sections, and a label line (with a character count) was pasted into the description. The description also listed phone brands and third-party apps, which the policy treats as unneeded mentions of other brands.

## Fix

Generate one file per Play field holding only its text, and make the build refuse a field that starts with a label. Open the description with a sentence that says what the app is. Name other companies only to say what the app works with, never in the title, icon, feature graphic or screenshot captions.
