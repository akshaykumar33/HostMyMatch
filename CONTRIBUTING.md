# Contributing

## Workflow

1. Pick a task from `.engineering/tasks/registry.json` (or open a GitHub issue for new work).
2. Branch from `main`: `<type>/<scope>-<slug>`, for example `feat/engine-single-elimination`.
3. Follow the feature lifecycle in `.engineering/workflows/feature-lifecycle.md`. Gates scale with risk:
   a typo fix needs none, a new auth flow needs a threat model and an independent review.
4. Commit with [Conventional Commits](https://www.conventionalcommits.org/):
   `<type>(<scope>): <imperative lowercase subject>`, 72 characters or fewer, body explaining why.
5. Run `node scripts/engineering/check.mjs` and any tests for the code you touched.
6. Open a pull request into `main` with **What / Why / How to verify** sections. State plainly
   anything you did not verify.
7. The owner merges with a merge commit. Branches are never deleted.

**Types:** feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert.
**Scopes:** repo, engineering, docs, research, product, arch, web, api, engine, infra, ci, security, labs.

## Definition of done

The full checklist is in `.engineering/constitution/constitution.md` §Definition of Done. In short:
acceptance criteria pass, authorization is server-side, tenant isolation is tested, UI states and
viewports are checked, docs and coverage are updated, and someone other than the author reviewed it.

## Never

- Commit secrets or `.env` files.
- Disable a failing test to turn CI green.
- Provision cloud resources without approval.
- Mark work done that has not been verified.
