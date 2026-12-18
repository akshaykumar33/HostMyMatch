# HostMyMatch

A multi-tenant competition operating system for physical sports, esports, school and corporate
tournaments, hackathons and leagues, running online, offline or hybrid.

> **Status: Phase 0–1 (engineering organization, research and product definition).**
> There is no runnable application yet. See [`.engineering/progress/status.md`](.engineering/progress/status.md)
> for what actually exists today.

## Repository map

| Path | What it holds |
|---|---|
| `CLAUDE.md`, `AGENTS.md` | Instructions for AI agents working in the repo |
| `.engineering/` | Constitution, task registry, coverage registry, handovers, templates, original prompts |
| `.claude/` | Claude Code agents, skills, path-scoped rules, hooks and permissions |
| `docs/` | Research, product requirements, architecture, ADRs, RFCs, cost and security docs |
| `scripts/engineering/` | Checks that keep the registries valid and the coverage report current |

The target monorepo layout (`apps/`, `services/`, `packages/`, `labs/` and more) is described in
[`docs/architecture/repository-structure.md`](docs/architecture/repository-structure.md).
Directories are created when an approved phase needs them, not before.

## Working in the repo

Requirements today: Node.js 24+ and Git.

```sh
node scripts/engineering/check.mjs      # validate registries and regenerate the coverage report
```

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request and
[`SECURITY.md`](SECURITY.md) before reporting a vulnerability.

## Cost policy

Cloud spend is authorized at **zero**. Everything runs locally until the owner approves a written
estimate. See [`docs/cost/zero-cost-policy.md`](docs/cost/zero-cost-policy.md).
