---
id: xcodebuild-test-diagnostics
title: Each failing UI test spends minutes in simctl diagnose
platform: ios
stage: prepare
severity: info
checked: 2026-10-28
seen_in: []
---

## Symptom

A UI test run with a few failures takes far longer than the tests themselves.

## Cause

`xcodebuild test` collects diagnostics for every failure, up to ten minutes each.

## Fix

Pass `-collect-test-diagnostics never` to `xcodebuild test` in local and CI runs.
