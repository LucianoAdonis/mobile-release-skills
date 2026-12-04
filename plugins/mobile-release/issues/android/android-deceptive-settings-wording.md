---
id: android-deceptive-settings-wording
title: Copy that nudges users to change settings or remove apps risks the Deceptive Behavior policy
platform: android
stage: review
severity: warn
checked: 2026-12-04
source: https://support.google.com/googleplay/android-developer/answer/17006354
seen_in: []
---

## Symptom

An app that inspects device settings or installed apps is at risk of removal or account suspension, which is hard to recover from on a new personal account.

## Cause

The policy forbids apps that "encourage or incentivize users into removing or disabling third-party apps or modifying device settings" unless they are a verifiable security service.

## Fix

Describe and leave the decision to the user: say what is set and where the switch is, never "turn off", "uninstall" or a named replacement. Never call the app an antivirus or say it protects or detects. Never colour another company's app as an error. Remove debug-only checks that name other vendors from the release build, and state the app's case in the review notes.
