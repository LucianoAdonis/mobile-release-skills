---
id: ios-equivalent-login
title: A third-party login needs an equivalent private option such as Sign in with Apple
platform: ios
stage: review
severity: blocker
checked: 2026-12-04
seen_in: []
---

## Symptom

An app offering Google sign-in is rejected under guideline 4.8, or the Apple button appears but fails.

## Cause

Apple asks for an equivalent login option when the app uses a third-party login. The Apple button only works once the App ID has the capability and the auth provider has Apple's Services ID and key.

## Fix

Add the Sign in with Apple entitlement and capability, configure the provider's Apple connection with its key, and register the app (team prefix and bundle id) with the provider. Check the web sign-in on any shared instance too, since a half-configured Apple connection breaks its button there.
