---
id: ios27-contextmenu-first-tap
title: A context menu item ignores the first tap on iOS 27
platform: ios
stage: prepare
severity: warn
checked: 2026-10-28
seen_in: []
---

## Symptom

A `.contextMenu` on a plain view (not a `List` row) opens, but the first tap on
one of its items does nothing. iOS 26.5 is not affected.

## Cause

SwiftUI owes the open menu one `updateVisibleMenu` and sends it with the app's
next render. When that render comes from the touch on the item, UIKit cancels
the touch. The usual trigger is state written on every touch and observed by a
view, such as an idle timer's last-touch date.

## Fix

Keep per-touch bookkeeping out of observation (`@ObservationIgnored`).
