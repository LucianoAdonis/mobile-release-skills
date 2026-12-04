---
id: ios-extension-memory
title: Share extensions can be ended under memory pressure
platform: ios
stage: test
severity: warn
checked: 2026-12-04
source: https://developer.apple.com/documentation/xcode/identifying-high-memory-use-with-jetsam-event-reports
seen_in: []
---

## Symptom

A Share extension handling long input works in the simulator but may be terminated on a phone mid-task, interrupting the user.

## Cause

Extensions run with much tighter memory than apps, and the system ends them under pressure. Peaks depend on input size and repeated actions in one session.

## Fix

Set an internal memory budget and measure physical footprint on a device with long fixtures and repeated actions. Compare one change at a time against a baseline; a single run does not prove a reduction. Record limits of each measurement with the build.
