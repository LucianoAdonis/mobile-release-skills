---
id: store-name-taken
title: The store name may already be taken, so check it before branding
platform: all
stage: prepare
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

App Store Connect refuses the app name because another app uses it, or a Play search shows apps with the working name.

## Cause

App Store names are unique across the store. On Play, duplicates are allowed but confusing.

## Fix

Search both stores before the name reaches assets. Have a few suffixed store names ready ("Name: What It Does"); the home screen name can stay short and differ from the store name. Keep bundle and application ids neutral so a rename never touches them, and generate every asset that carries the name from one source.
