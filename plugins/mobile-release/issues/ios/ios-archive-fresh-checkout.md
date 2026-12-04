---
id: ios-archive-fresh-checkout
title: Archives built from a working copy can carry stale resources
platform: ios
stage: release
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

The archive is larger than expected or holds files the current code excludes; the same revision built elsewhere differs.

## Cause

Generated or copied resources from earlier builds stay in the working copy and get packaged. One cleanup saved about 9.6 MB.

## Fix

Make packaging remove excluded files before copying, and compare the archive's resource list and hashes against a build from a fresh clone. Generate directories the project generator expects before it runs, and pin build tool versions.
