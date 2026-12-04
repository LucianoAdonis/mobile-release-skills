---
id: ios-content-rights
title: The content rights declaration must be answered before submission
platform: ios
stage: review
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

A version cannot be submitted, or the declaration is missing from the app record, although the listing is complete.

## Cause

App Information asks whether the app contains, shows or accesses third-party content and whether you hold the rights. Release tools often have no command for it; it is the app attribute `contentRightsDeclaration`.

## Fix

Have the owner decide the truthful answer after checking actual licences (generated voices, scans, catalogue data), then write it and read it back twice. Record the evidence (licence terms, plan) with the release package.
