---
id: android-store-screenshots
title: Tall phone captures break Play's 2:1 limit, and emulator captures can hold system dialogs
platform: android
stage: prepare
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

A 1080 x 2400 capture is refused or cropped; or a store screenshot shows "System UI isn't responding" or a launcher dialog over the app.

## Cause

Play requires the long side of a phone screenshot to be at most twice the short side, and modern phones are taller than 2:1. A loaded host makes the emulator raise its own ANR dialogs, which a scripted capture records.

## Fix

Place tall captures on a canvas (for example 1200 x 2400) instead of cropping. Make the capture script check that the app's own window is in front before and after each shot and retry otherwise, then look at every image before upload. Keep 2 to 8 per language, at least 4 at 1080 px or more.
