---
name: hmm-task-registry
description: Add, update, start or complete tasks in the HostMyMatch task and milestone registry (.engineering/tasks/registry.json), with evidence. Use whenever work is planned, started, blocked or finished, or when asked for project status.
---

# Task registry procedure

The registry is `.engineering/tasks/registry.json`. It is the only source of truth for what is planned,
in progress and done. `status.md` is generated from it by humans and agents, never the other way round.

## Task shape

```json
{
  "id": "P1-007",
  "title": "Write competitor matrix",
  "phase": 1,
  "milestone": "M1.1",
  "priority": "P0",
  "risk": "T1",
  "status": "todo",
  "owner": "product-strategist",
  "dependsOn": ["P1-001"],
  "acceptance": ["Every row cites a source URL and access date"],
  "evidence": [],
  "risks": [],
  "files": ["docs/research/competitor-matrix.md"],
  "adrs": [],
  "notes": ""
}
```

- `status`: `todo` · `in-progress` · `blocked` · `review` · `done` · `dropped`
- `priority`: `P0` (blocks the milestone) · `P1` · `P2` · `P3`
- `risk`: tier from `.engineering/workflows/feature-lifecycle.md` (`T0`–`T4`)
- `evidence`: strings such as `"cmd: pnpm test:engineering → 28 pass, 0 fail"` or a file path.

## Procedure

1. **Add:** next free id in the phase (`P<phase>-<nnn>`), acceptance criteria written as checks someone else can run.
2. **Start:** set `in-progress`; only one in-progress task per agent.
3. **Block:** set `blocked` and say in `notes` what unblocks it and who.
4. **Finish:** run the acceptance checks, append real evidence, then set `done`. If any check was not run, keep
   it in `review` and say which check is missing.
5. Validate: `node scripts/engineering/check.mjs`.

## Quality gate

The checker fails if a `done` task has no evidence, a dependency id does not exist, an id repeats, or a status is unknown.

## Output

An updated registry that passes the checker, plus a one-line summary of what changed.
