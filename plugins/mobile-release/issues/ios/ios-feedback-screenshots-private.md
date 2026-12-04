---
id: ios-feedback-screenshots-private
title: TestFlight feedback screenshots can hold personal data
platform: ios
stage: test
severity: info
checked: 2026-12-04
seen_in: []
---

## Symptom

A workflow that pulls TestFlight feedback into the repo commits screenshots showing a tester's face, health entries or other private content, and agents read them.

## Cause

Feedback screenshots are whatever was on the tester's screen. Pulling them through the API puts them on disk, in git and in a model's context.

## Fix

Decide per app which feedback screenshots may be pulled, committed or opened. Default to describing sensitive screens in words, keep pulled images out of git until the owner agrees, and add sensitive folders to `.gitignore`.
