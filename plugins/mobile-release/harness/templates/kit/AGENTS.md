# For agents

- Steps live in `plugins/{{name}}/skills/`, traps in `plugins/{{name}}/issues/<platform>/`, one file each.
- Hit a trap that is not recorded? `mrel learn "<title>" --platform p --stage s`, fill it in, open a PR.
- Something wrong or missing that you cannot fix? `mrel request "<title>" --brief "..."`.
- Run `mrel check` before committing. No em dashes, no secrets, no personal data.
