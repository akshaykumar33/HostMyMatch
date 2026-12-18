---
name: hmm-feature-lifecycle
description: Run a HostMyMatch feature or change through the risk-tiered lifecycle (discovery to operations), choosing the mandatory gates by tier T0–T4 and producing the plan, tests, review and docs each gate needs. Use when starting any feature, endpoint, screen, migration or integration.
---

# Feature lifecycle procedure

Reference: `.engineering/workflows/feature-lifecycle.md` (tiers and stage owners).

## Steps

1. **Classify.** Assign a risk tier. If the change touches auth, authorization, payments, tenancy, webhooks,
   uploads or AI tools, it is at least T3. New service, store, runtime or anything with spend is T4.
2. **Register.** Create or update the task (`hmm-task-registry`) with acceptance criteria and tier.
3. **Plan (T2+).** Write in the task `notes`: files to touch, data changes, contract changes, test list, rollback.
   T4 → write an RFC from `.engineering/templates/rfc.md` and stop for owner approval.
4. **Threat model (T3+).** Run `hmm-threat-model`.
5. **Contracts first (T2+).** Change `contracts/` and get architect review before implementing handlers or clients.
6. **Implement** on a feature branch in small, Conventional commits.
7. **Test.** Run the tests the tier needs; paste real outcomes into the task evidence. For UI, check
   360/768/1280/1920 widths, light and dark, keyboard-only.
8. **Review.** Delegate to `code-reviewer`; T3+ also to `security-engineer`. Fix blockers.
9. **Document.** LLD notes, API docs and a learning journal entry for T2+.
10. **Readiness (T2+).** Migration and rollback plan, feature flag, logs, metrics and traces, runbook if alerting.
11. **Close.** Definition of Done (constitution §9) → task `done` → `hmm-handover`.

## Validation commands

```sh
node scripts/engineering/check.mjs
git diff --stat main...HEAD
# plus the package's own: pnpm lint && pnpm typecheck && pnpm test
```

## Quality gate

No stage the tier marks mandatory is skipped without an owner approval recorded in the task.

## Expected output

Merged-ready branch, task with evidence, review report, updated docs and coverage.
