Release knowledge kept in one place instead of in each app repo. Three
layers:

- **Skills** tell an agent the steps for each stage.
- **Known issues** record the traps someone already hit, one file each, with
  the date they were last checked.
- **The harness** (`mrel`) checks an app repo before a stage, prints the
  caveats that apply, refuses irreversible steps without a named approver and
  logs every run.

New here? Read [Use it in an app repo](guides/use-in-an-app-repo.html), then
the [known issues](issues/index.html) for your platform. Want the ideas
without the code? [Reusable patterns](guides/patterns.html).
