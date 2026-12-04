---
id: support-pages-live
title: Support and privacy URLs must be live, public and answered before submission
platform: all
stage: review
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

Review finds a privacy or support link that needs a login, returns an error, or points at a mailbox nobody reads.

## Cause

The pages are drafted with the listing but published on a separate site with its own deploy, and a support alias is assumed to work because its DNS resolves.

## Fix

Publish the pages before submitting and check each URL answers 200 without a login. Link the privacy policy from inside the app too. Send a test message to the support address and reply from it; working DNS does not prove delivery.
