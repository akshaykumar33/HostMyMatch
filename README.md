# HostMyMatch

A multi-tenant competition operating system for physical sports, esports, school and corporate
tournaments, hackathons and leagues, running online, offline or hybrid.

**Live site: [hostmymatch-app.vercel.app](https://hostmymatch-app.vercel.app)**

[![The HostMyMatch home page](docs/images/home.jpg)](https://hostmymatch-app.vercel.app)

> **Status: early build.** Anyone can browse real results and example clubs, and make brackets that stay in
> their own browser. Signing in and running a club work on a local copy; online sign-in is being connected.
> See [`.engineering/progress/status.md`](.engineering/progress/status.md) for what exists today.

## Repository map

| Path | What it holds |
|---|---|
| `CLAUDE.md`, `AGENTS.md` | Instructions for AI agents working in the repo |
| `.engineering/` | Constitution, task registry, coverage registry, handovers, templates, original prompts |
| `.claude/` | Claude Code agents, skills, path-scoped rules, hooks and permissions |
| `apps/web/` | The website (Next.js) |
| `services/core-api/` | The API (NestJS) |
| `packages/` | Competition engine, permissions and example data |
| `data/` | Database migrations and tenant isolation tests |
| `docs/` | Research, product requirements, architecture, ADRs, RFCs, cost and security docs |
| `scripts/engineering/` | Checks that keep the registries valid and the coverage report current |

The full planned layout is described in
[`docs/architecture/repository-structure.md`](docs/architecture/repository-structure.md).
Directories are created when an approved phase needs them, not before.

## Working in the repo

Requirements today: Node.js 24+ and Git.

```sh
node scripts/engineering/check.mjs      # validate registries and regenerate the coverage report
```

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request and
[`SECURITY.md`](SECURITY.md) before reporting a vulnerability.

## Try it with example data

Needs Docker and Node 24. Everything stays on this computer.

1. `pnpm install`, then `pnpm demo:up`. It starts the database and the sign-in service, fills them with invented clubs, people and tournaments, and prints the password for the example accounts.
2. `pnpm --filter @hostmymatch/core-api start` runs the API on port 4100.
3. `pnpm web:build`, then `pnpm --filter @hostmymatch/web start -p 3100`. Open http://localhost:3100/account and sign in as `owner@example.test`, `admin@example.test`, `organizer@example.test` or `scorer@example.test`.

For port 3200 instead, set `APP_URL=http://localhost:3200` and start with `-p 3200`. All 20 accounts are listed in `infrastructure/local/.demo/logins.md`, which git ignores. The Tournaments page has its own "Load examples" button and needs no account.

## Cost policy

Cloud spend is authorized at **zero**. Everything runs locally until the owner approves a written
estimate. See [`docs/cost/zero-cost-policy.md`](docs/cost/zero-cost-policy.md).
