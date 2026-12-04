---
id: android-keystore-password-ascii
title: A PKCS12 upload keystore refuses a non-ASCII password
platform: android
stage: prepare
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

`keytool` fails with "Password is not ASCII" while creating the upload key, or `/usr/bin/keytool` on macOS fails because no system Java is installed.

## Cause

Current keytool creates PKCS12 keystores, which keep the key and store under one password and accept only plain ASCII (no accented letters or emoji). The macOS `/usr/bin/keytool` is a stub.

## Fix

Have the key script refuse a non-ASCII password before calling keytool, and call the JDK's own keytool. Use one password for store and key, keep a copy of the keystore off the machine and the password in a password manager.
