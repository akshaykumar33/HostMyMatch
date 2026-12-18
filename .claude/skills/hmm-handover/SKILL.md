---
name: hmm-handover
description: Write the end-of-session HostMyMatch handover and update progress status so the next session resumes from files. Use at the end of every meaningful task, before context runs low, or when the owner asks to stop or pause.
---

# Handover procedure

## Steps

1. Run `git status --short` and `git log --oneline -5`. Note uncommitted work explicitly.
2. Collect what was verified this session: each command and its real outcome. Separate anything not verified.
3. Update task statuses and evidence (`hmm-task-registry`).
4. Update `.engineering/coverage/coverage.json` for any concept whose status changed (`hmm-coverage`).
5. Copy `.engineering/templates/handover.md` to `.engineering/handovers/YYYY-MM-DD-NN.md` (NN = 01, 02 …
   for that day) and fill every section. The `## Next actions` heading must stay exactly as written:
   the SessionStart hook reads it.
6. Update the top of `.engineering/progress/status.md` (phase, milestone, last updated, blockers).
7. Run `node scripts/engineering/check.mjs` and record its result in the handover.

## Prerequisites

The working tree is on a feature branch.

## Quality gate

- Every "done" claim in the handover appears in the registry with evidence.
- The continuation line names a concrete task id and its first step.
- No secrets, tokens or personal data in the handover.

## Expected output

A new handover file, an updated status file, a passing checker.
