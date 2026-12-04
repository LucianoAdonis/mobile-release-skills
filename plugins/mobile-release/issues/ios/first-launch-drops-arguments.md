---
id: first-launch-drops-arguments
title: The first launch after install can drop launch arguments
platform: ios
stage: prepare
severity: info
checked: 2026-10-28
seen_in: []
---

## Symptom

The first UI test after `xcodebuild` installs a changed build runs without its
launch arguments (seen on iOS 26.5 and 27.0), so it fails in setup.

## Fix

Do one throwaway launch before the suite to absorb it.
