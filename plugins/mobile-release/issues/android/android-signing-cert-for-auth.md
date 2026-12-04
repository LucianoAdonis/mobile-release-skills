---
id: android-signing-cert-for-auth
title: Auth providers need the Play app signing certificate, not only the upload key
platform: android
stage: release
severity: blocker
checked: 2026-12-04
seen_in: []
---

## Symptom

Sign-in, passkeys or app links work on debug and sideloaded builds but fail for testers who install from Play.

## Cause

With Play App Signing, Play re-signs the app with its own app signing key. Providers that verify the app by certificate fingerprint (Google Sign-In, Clerk native apps, Digital Asset Links) only know the debug or upload key.

## Fix

Register the SHA-256 of every signing key: debug, upload key, and Play's app signing key (Play Console, Test and release, App integrity). Also allowlist the Android SDK's own mobile redirect URI, which can differ from the iOS one. Test a real sign-in from a Play-installed build.
