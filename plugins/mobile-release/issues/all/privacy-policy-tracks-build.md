---
id: privacy-policy-tracks-build
title: The privacy policy drifts from what the release build actually reads
platform: all
stage: prepare
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

A check of the policy against the code finds gaps: settings read, device make and model in shared output, install sources, what a stored mark keeps, files the app opens. One such check found eleven.

## Cause

The policy is written once, while new reads and stored fields are added feature by feature.

## Fix

Treat the policy as a list of what the release build reads, stores and hands to other apps. Make any new read, stored field or shared line update the policy in the same change, and have a second reader check the policy against the code before each submission.
