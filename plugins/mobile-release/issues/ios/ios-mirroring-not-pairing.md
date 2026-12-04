---
id: ios-mirroring-not-pairing
title: iPhone Mirroring is not an Xcode device connection
platform: ios
stage: test
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

Tests run through iPhone Mirroring, but `xcrun devicectl list devices` shows nothing, and Instruments, memory and logs are unavailable.

## Cause

Mirroring gives visual control only. Xcode needs USB or wireless pairing plus Developer Mode, which needs a restart on the phone. The Mac keyboard also replaces the software keyboard.

## Fix

Use Mirroring for visual checks and TestFlight updates only. Pair over USB and enable Developer Mode for profiling. Check the software keyboard, audio and VoiceOver directly on the phone. Update through TestFlight rather than reinstalling, to keep the tester's data.
