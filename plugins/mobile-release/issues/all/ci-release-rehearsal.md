---
id: ci-release-rehearsal
title: Rehearse the signing workflow before the first real tag
platform: all
stage: release
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

The first tagged release fails halfway on a missing secret, a denied signing permission or a pending account agreement.

## Cause

Signing in CI depends on secrets and account state that nothing exercises until a release runs. Anyone who can edit a workflow can also sign with those secrets.

## Fix

Let the release workflow run by hand as a rehearsal that builds and signs identically but keeps the files as short-lived artifacts and publishes nothing. Run it once before the first tag. Put the job in a protected environment with required reviewers, remove key files in an always-run step, and pin actions to commit SHAs.
