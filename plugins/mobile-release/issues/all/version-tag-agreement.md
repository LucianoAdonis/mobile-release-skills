---
id: version-tag-agreement
title: The release tag, build file and store metadata must carry one version
platform: all
stage: release
severity: warn
checked: 2026-12-04
seen_in: []
---

## Symptom

A tag builds a binary whose version differs from the tag, or the store package names an older version.

## Cause

The version lives in several places (tag, Gradle or project.yml, a store metadata file), edited by hand.

## Fix

Use one release script that refuses a dirty tree and a version not higher than the current one, raises version name and build number in every file, runs tests, commits and tags, and never pushes. Make the CI release job compare the tag with the build file and fail before building. Push the branch before the tag.
