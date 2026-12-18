# HostMyMatch — project instructions

HostMyMatch is a multi-tenant competition operating system (sports, esports, hackathons, leagues).
The full mandate is `.engineering/prompts/starter.md`. The **canonical, distilled rules** are in
`.engineering/constitution/constitution.md`. Read that before non-trivial work. This file stays short.

## Session start (every time)

1. Read `.engineering/progress/status.md` (current phase, milestone and blockers).
2. Read the latest file in `.engineering/handovers/`.
3. Pick the highest-priority unblocked task from `.engineering/tasks/registry.json`.
4. Run `git status` and confirm you are on a feature branch, never `main`.

## Session end (every meaningful task)

Update the task's status and evidence in the registry, update `.engineering/coverage/coverage.json`
when a concept moves state, write a handover from `.engineering/templates/handover.md`, then run
`node scripts/engineering/check.mjs`.

## Hard boundaries (details in the constitution)

- **Zero cloud spend.** Do not run `terraform apply`, `cdk deploy`, `sam deploy` or AWS create/run commands
  without the owner's explicit approval of a written cost estimate. A hook blocks the common ones.
- Never read, print or commit secrets (`.env*`, `~/.aws/credentials`, keys).
- Server-side authorization and tenant isolation on every data path. The frontend is never the authority.
- Never fabricate research, test results, benchmarks or scans. Record commands run and their real output.
- Planned is not implemented: coverage statuses must match evidence.
- Major architecture decisions need an ADR in `docs/adr/` and owner approval before implementation.

## Where things live

| Need | Location |
|---|---|
| Rules scoped to file paths | `.claude/rules/` |
| Role agents | `.claude/agents/` (orchestrator assigns work) |
| Project procedures | `.claude/skills/` |
| Tasks and milestones | `.engineering/tasks/registry.json` |
| Engineering coverage | `.engineering/coverage/coverage.json` → `docs/engineering-coverage/report.md` |
| Decisions | `docs/adr/` (accepted), `docs/rfc/` (proposals) |
| Research, product, architecture | `docs/research/`, `docs/product/`, `docs/architecture/` |

## Git

Conventional Commits, branch `<type>/<scope>-<slug>`, PR into `main`, merge commits only after the
owner confirms. No AI attribution anywhere. Scopes: `repo`, `engineering`, `docs`, `research`, `product`,
`arch`, `web`, `api`, `engine`, `infra`, `ci`, `security`, `labs`.
