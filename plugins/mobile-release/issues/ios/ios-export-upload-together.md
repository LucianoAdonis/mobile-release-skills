---
id: ios-export-upload-together
title: A separate local export can leave an upload record that refuses the real upload
platform: ios
stage: release
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

The upload of a build number is refused although no build with that number appears as processed.

## Cause

A local App Store export run before the upload can leave Apple an empty upload record for that build number, which then refuses the real upload. Apple also refuses a second upload of the same build number while the first is still processing.

## Fix

Export and upload in one command. If processing is slow, read the build and upload records before acting; never resend or raise the build number to hide an unknown state. A slow build can take hours and still finish VALID on its own.
