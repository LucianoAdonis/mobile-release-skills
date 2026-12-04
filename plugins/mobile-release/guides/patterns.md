---
title: Reusable patterns
---

# Reusable patterns

These are the ideas under the kit, written so another tool, script or kit can
copy them without copying the code. Each one came from a release that went
wrong without it.

## 1. Four stages, never blurred

Prepare, test track, review, public release. A request authorises its own stage
and the ones before it. Tools name the stage in their output and refuse to
drift into the next one.

**Use it when** a process has steps that look alike but differ in who can see
the result.

## 2. Go-ahead gates for irreversible steps

A step that publishes, submits, rotates a key or deletes is marked
`irreversible` and will not run without a named approver
(`mrel run <step> --approved-by NAME`). The approval is logged next to the
commit it ran from.

**Use it when** an agent can run the command but should not decide to.

## 3. Read back after every write

Saved is not published, uploaded is not processed, submitted is not approved,
approved is not released. After a write, read the real state and record what
the system said, not what the command printed.

## 4. Plan, then apply

Commands print what they would change by default and change it only with
`--apply` (or here, run only without `--dry-run`). The plan is the review
artifact; the apply is the action.

## 5. Record where a secret lives, never its value

Profiles name a path, keychain item or CI secret. A preflight fails when a
secret-shaped file is tracked. Logs print structural error codes, never raw
API responses, which can carry contacts and signed URLs.

## 6. One profile file per consuming repo

Shared knowledge lives in the kit. Facts about one app (IDs, signing,
defaults, history) live in that app's `release/RELEASE.md`. A fresh session
reads both and has to rediscover nothing.

## 7. Known issues as one file each, with a checked date

A trap is a small Markdown file with `platform`, `stage`, `severity`,
`checked` and `seen_in`. One file each means no merge conflicts, a clean
history per trap, and a page per trap on the site. The `checked` date turns
into a "re-verify" flag after `staleAfterDays`, because store rules change.

## 8. Rules as data, not prose

A number that a check depends on (Play's target SDK floor, its start date, the
source URL) lives in `kit.json` under `rules`. Updating the rule updates the
check, the docs and the caveat together.

## 9. Learn in place, request when you cannot

Whoever hits a new trap records it (`mrel learn`) in the same session. Whoever
finds something wrong but cannot fix it files a request (`mrel request`) that
goes to the Ruche queue when a key is configured, otherwise to a prefilled
GitHub issue. Nothing depends on someone remembering later.

## 10. Human-only work goes to the queue

Some fixes need a store login, a physical device, an owner decision or a
person's time to double-check. Those become queue items with a `needs_human`
reason, so an agent can prepare everything around them and a person can clear
them in a batch.

## 11. Evidence receipts

Each stage leaves a small sanitised JSON receipt: IDs, states, timestamps,
build, commit. It is enough to prove what happened and safe to commit.

## 12. One source, many views

Skills, issues and rules are the source. The docs site, `issues.json` for
tools, the CLI caveats and the plugin are all generated from them, so they
cannot disagree.
