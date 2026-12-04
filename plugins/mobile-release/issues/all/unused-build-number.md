---
id: unused-build-number
title: A build number the store has seen is burned
platform: all
stage: prepare
severity: warn
checked: 2026-12-04
seen_in: []
---

The store rejects any build number / versionCode it has already seen, even from a failed upload. Pick a new one rather than reusing.
