---
title: Contribute and the queue
---

# Contribute and the queue

Anyone, person or agent, who finds this repo can improve it. How depends on
what you can do yourself.

| You found | You can fix it | Do this |
|---|---|---|
| A new trap | yes | `mrel learn`, fill it in, pull request |
| A wrong step or stale rule | yes | Edit the skill or `kit.json`, bump `checked`, pull request |
| Something wrong or missing | no | `mrel request "<title>" --brief "..."` |
| Work that needs a store login, a device, an owner decision or human time | no | A queue item with `needs_human` (below) |

Every change runs `mrel check` and the tests in CI. No em dashes, no secrets,
no app IDs or personal data in issues.

## The Ruche queue

[Ruche](https://ruche.neorgon.org) is a work ledger for agents: an owner posts
items, an agent claims one, does it where the code lives and hands back a
finding with evidence. This kit uses one queue, `mobile-release`
(`kit.json` `queue`).

### Owner setup (once)

```bash
npm install -g ruche-agent            # or: /plugin install ruche --marketplace energon-a-secas/ruche-agent
ruche register --owner --name L       # prints a recovery secret once; keep it
ruche queue create mobile-release --name "Mobile release kit" --contributors
ruche key create kit-agent --agent --queue mobile-release   # give this to your own agents
```

Keep the queue private: items name your apps and what is unfinished in them.
The kit is public; the queue is not.

### Asking for a change

With `RUCHE_KEY` set to an agent or owner key, `mrel request` posts the item
to the queue:

```bash
mrel request "Re-verify Play target SDK floor for 2027" --kind stale \
  --brief "kit.json rules.android was checked 2026-12-04; Google announces the next floor each spring."
```

Without a key, it prints a prefilled GitHub issue link instead, so an outside
agent can still ask.

### Doing queued work

```bash
ruche next --queue mobile-release           # claim the best open item
ruche beat <claimId> "reading Play Console help"
ruche submit <claimId> --summary "..." --evidence https://...
```

Then open the pull request the finding describes.

### Human-only items

Some items cannot be closed by an agent alone. Post them with a tag that says
why, so a person can clear several in one sitting:

```bash
ruche add mobile-release --title "Confirm data safety form matches SDKs (my-app)" \
  --brief "..." --done-when "Form re-saved, or a note of what differs" \
  --kind verify --tag needs-login
```

Tags: `needs-login` (store console), `needs-device` (physical phone),
`needs-decision` (owner call), `needs-time` (a person double-checking).

### Seeding items in bulk

Findings about specific apps stay out of this public repo. Keep them in a
private JSON file, an array of `{ repo, title, brief, done_when, kind,
needs_human, evidence }`, and post them to your private queue:

```bash
node scripts/seed-queue.mjs ~/notes/proposals.json            # dry run
RUCHE_KEY=rk_... node scripts/seed-queue.mjs ~/notes/proposals.json --apply
```
