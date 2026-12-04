---
id: companion-backend-live-first
title: Deploy the backend or site a build depends on before uploading it
platform: all
stage: release
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

Testers or reviewers get silent wrong results: shared links decode as nothing, or the app says something was deleted that the old server still keeps.

## Cause

The new build writes a newer link format or relies on server behaviour that is not live yet, while the old site or backend accepts the request without an error.

## Fix

Order every release as: backend or site first, wait for it to be live, then upload. Make the upload target refuse to run unless the companion checkout is clean and at the deployed revision. Keep new servers able to read old clients' data, so the reverse order stays safe.
