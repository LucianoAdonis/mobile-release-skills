---
id: ios-age-rating-display
title: The API's age rating value differs from what storefronts show
platform: ios
stage: review
severity: info
checked: 2026-12-04
source: https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions
seen_in: []
---

## Symptom

The API reads back 12+ while App Store Connect shows 13+ in most regions, 16+ or 12+ in others, and a separate value for Brazil. Saved answers read back with different enum names.

## Cause

Current systems use a newer rating scheme per region; the API's global value is the legacy one. Writes use `INFREQUENT` and `FREQUENT`, readback may return `INFREQUENT_OR_MILD` and `FREQUENT_OR_INTENSE`.

## Fix

Report the authenticated page's regional values, not the API's global one. Normalise the enum aliases when diffing. Answer from the content actually bundled: a reference dictionary with mature words counts, even if the app's own lessons are mild.
