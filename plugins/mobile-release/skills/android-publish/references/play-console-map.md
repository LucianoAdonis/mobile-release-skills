# Where things live in Play Console

Open [Play Console](https://play.google.com/console) > the app. Menu names
move between redesigns; search the console if a path below has drifted, and
file an update request so this table gets fixed.

| Item | Location |
|---|---|
| App name, short and full description, screenshots, icon, feature graphic | Grow users > Store presence > Main store listing |
| Translations | Main store listing > Manage translations |
| Privacy policy URL, app access, ads, content rating, target audience, data safety, government / financial / health declarations | Policy and programs > App content (also linked from the Dashboard setup tasks) |
| Internal, closed, open testing tracks and testers | Test and release > Testing |
| Production releases, staged rollout, halt | Test and release > Production |
| Countries / regions | Production > Countries / regions |
| Managed publishing | Publishing overview |
| App signing key and upload certificate | Test and release > Setup > App signing (also App integrity) |
| Pre-launch report, Android vitals (crashes, ANRs) | Monitor and improve |
| Users and permissions, service accounts for the API | Users and permissions (account level) |
| Developer account, identity verification, payments profile | Account details / Settings (account level) |

## Gotchas

- Declarations in App content are versioned with the app's behaviour. Adding
  an SDK can silently make the data safety form wrong.
- A closed test only counts toward the new-account 14-day rule while testers
  stay opted in. Track the count daily during that window.
- Release notes are per language and limited to 500 characters each.
- A rejected update does not affect the live version, but a policy strike on
  the account can. Read rejection emails fully before resubmitting.
