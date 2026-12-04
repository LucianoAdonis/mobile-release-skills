---
id: ios-processing
title: Uploaded builds are not usable until processed
platform: ios
stage: test
severity: info
checked: 2026-12-04
seen_in: []
---

An upload is not usable until App Store Connect finishes processing it. Read the build state before assigning testers.

Right after an upload, listing builds can return nothing for a while (one build took hours, another minutes). A script that reads that as a failed upload and uploads again with the same number burns it. Poll the processing state with backoff instead; if a retry is truly needed, bump the build number.
