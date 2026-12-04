---
id: ios-portal-only-identifiers
title: App records, App Groups and iCloud containers need the web portal and are permanent
platform: ios
stage: prepare
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

An automated setup registers bundle ids but stops at the App Group, iCloud container or app record. A typed identifier ends up as `group.group.<id>`.

## Cause

The App Store Connect API cannot create an app record, an App Group or an iCloud container. The portal forms add the `group.` and `iCloud.` prefixes themselves. Bundle ids, App Groups and iCloud containers cannot be deleted once registered.

## Fix

Get the owner's approval of every identifier before registering. Register bundle ids through the API, then do the rest in the portal: type the identifier without its prefix, assign it to each App ID, reload each App ID page to confirm. When automating those forms, a dropdown ignores a programmatic value until a `change` event follows.
