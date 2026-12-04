---
id: review-demo-account-device-trust
title: New-device verification can lock the reviewer out of the demo account
platform: all
stage: review
severity: blocker
checked: 2026-12-04
seen_in: []
---

## Symptom

The demo account works on the team's phones, but a reviewer on a new device would be asked for an emailed code they cannot read, and the app comes back rejected after days in the queue.

## Cause

Auth providers (Clerk's Device Trust, for example, on by default for newer instances) add a second step when a correct password comes from an unknown device and the account has no MFA. Breach-list checks can also refuse a weak demo password.

## Fix

Before submitting, sign in with the demo credentials in a private browser window on a product using the same auth instance. If a code is asked for, exempt only the demo account (a per-user bypass where the provider has one) rather than turning the protection off for everyone. Never hand reviewers a fixed test code.
