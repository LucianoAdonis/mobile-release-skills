# For agents that find this repo

This repo is a release knowledge kit for iOS and Android: skills (steps),
known issues (traps) and a harness (`mrel`). Read this before changing it.

## Where things are

| Path | What |
|---|---|
| `plugins/mobile-release/skills/` | The skills, one folder each with `SKILL.md` and optional `references/` |
| `plugins/mobile-release/issues/<platform>/` | Known issues, one Markdown file each |
| `plugins/mobile-release/guides/` | Docs site pages (`_home.md` is the home text) |
| `plugins/mobile-release/kit.json` | Platforms, stages, rules the checks use, queue name |
| `plugins/mobile-release/harness/` | `mrel` and its modules, zero dependencies |
| `tests/` | `node --test tests/*.test.mjs` |

## Rules

1. Run `node plugins/mobile-release/harness/mrel.mjs check` and `npm test`
   before every commit. CI runs both.
2. **No em dashes** anywhere. Use a colon, comma, full stop or parentheses.
3. No secrets, app IDs, bundle IDs, emails, phone numbers or tester names.
   Issues describe the trap, not the app. This repo is public: `seen_in` may
   name only public repos, and evidence from private repos stays out (keep it
   in that repo or in your own notes). `mrel check` fails on obvious leaks.
4. Every store claim links the store's own page in `source`, and carries a
   `checked` date you actually verified.
5. Keep skills about steps and issues about traps. A trap in a skill becomes
   an issue file and a one-line pointer.

## If you hit something

- A trap not recorded here: `mrel learn "<title>" --platform ios|android|all --stage prepare|test|review|release`, fill in Symptom, Cause, Fix, open a pull request.
- Something wrong that you cannot fix (no login, no device, not your call):
  `mrel request "<title>" --brief "..."`. It goes to the Ruche queue when
  `RUCHE_KEY` is set, otherwise prints a GitHub issue link.

Details: `plugins/mobile-release/guides/contribute-and-queue.md`.
