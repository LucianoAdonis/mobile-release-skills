---
id: android-listing-draft-not-submitted
title: A store listing saved as a draft is not sent for review
platform: android
stage: review
severity: blocker
checked: 2026-12-04
seen_in: []
---

## Symptom

A listing rejection comes back a second time with the same finding, even though the listing text was corrected in Play Console.

## Cause

In the listing editor, "Save as draft" keeps the change out of the next review. The resubmission carried the old text.

## Fix

Press Next, then Save on the Review step. Before sending, check that Publishing overview lists the listing change (for example "Store listings, Change full description"). Submission activity shows what each past submission held.
