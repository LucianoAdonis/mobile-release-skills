# {{title}}

Skills, known issues and a release harness, scaffolded with `mrel new`.

```bash
node plugins/{{name}}/harness/mrel.mjs check   # validate skills and issues
node plugins/{{name}}/harness/mrel.mjs build   # docs site into site/
```

Install in Claude Code: `/plugin marketplace add <owner>/<repo>` then
`/plugin install {{name}}@{{name}}`.

Agents changing this repo: read `AGENTS.md` first.
