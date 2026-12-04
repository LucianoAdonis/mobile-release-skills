---
id: ios-simulator-gaps
title: The simulator lacks services that only a device can prove
platform: ios
stage: test
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

A feature passes every simulator test, then fails or behaves differently on a TestFlight build on a phone.

## Cause

Simulators have no App Attest, no Sign in with Apple, no iCloud account, no camera, and lack some Vision ML models; brightness changes are ignored.

## Fix

List the device-only paths for each build and mark them unproven until checked on a phone through TestFlight. Use mocks or fallbacks in the simulator, and say in the test notes which paths they replace.
