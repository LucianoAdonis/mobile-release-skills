---
name: {{name}}-checklist
description: Use at the start of any {{title}} task to name the stage, load the known issues for it, and stop at steps that need the owner's go-ahead.
---

# {{title}} checklist

1. Name the stage asked for: prepare, test, review or release. Do not drift
   into a later one.
2. Run `mrel caveats <platform> --stage <stage>` and read every blocker.
3. Steps that publish something or cannot be undone need the owner's
   go-ahead, naming exactly what ships.
4. Read the result back from the real system before calling a stage done.
5. Hit a trap that is not in the known issues? Record it with `mrel learn`.
