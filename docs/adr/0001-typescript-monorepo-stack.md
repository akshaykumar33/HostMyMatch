# ADR-0001: TypeScript monorepo with Next.js web and NestJS API

- **Status:** accepted
- **Date:** 2026-12-18 (proposed) · 2026-12-25 (accepted by the owner)
- **Deciders:** project owner (approver); architect, frontend-engineer, backend-engineer consulted
- **Related:** P1-005, ADR-0002

## Context

The product needs a web app (organizer console and public pages) and an API, built by one owner with AI agents.
Node 24 and pnpm 10 are already installed; Go, Java and .NET are not.

## Problem

Which language, frameworks and repository layout should the core product use?

## Constraints

Zero cost; one developer; contracts shared between web and API; tooling must run on Windows; the starter mandate
suggests Next.js, NestJS and TypeScript as the production starting point.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. TypeScript monorepo: Next.js + NestJS, pnpm workspaces, Turborepo | One language end to end; shared types and Zod schemas; huge ecosystem; NestJS gives explicit modules for the monolith | NestJS decorators and DI add ceremony; Node is single-threaded for CPU-heavy work | Free / cheap container / scales horizontally | Hard (language) |
| B. Python FastAPI API + React (Vite) web | Python is ideal for later optimization and ML | Two languages for the core; no shared types without codegen | Free / cheap / fine | Hard |
| C. Go API + React web | Excellent concurrency and small binaries | Go not installed; slower product iteration; two languages | Free / cheapest / great | Hard |
| D. Next.js only (route handlers as the API) | Least moving parts | API tied to the web framework's lifecycle; weak module boundaries; awkward for long-lived connections and workers | Free / cheapest / limited | Medium |

## Decision

Option A. pnpm workspaces with Turborepo as the task runner. `apps/web` (Next.js), `services/core-api` (NestJS),
`packages/competition-engine` (framework-free TypeScript), `packages/contracts` (OpenAPI + Zod), `packages/ui`,
`packages/design-system`. Python joins later only for optimization and ML (`services/intelligence`), Go or Rust only
when a benchmark justifies it (labs first).

## Rationale

Shared contracts remove a whole class of web/API mismatch bugs for a solo developer. NestJS modules map cleanly to bounded
contexts, which ADR-0002 relies on. The competition engine stays pure TypeScript so it can also run in the browser
(offline bracket previews) and be ported to Rust/WASM in a lab.

## Consequences

Easier: one toolchain, one CI, type-safe contracts. Harder: CPU-heavy scheduling optimization must move to a worker
or Python service. We accept NestJS ceremony in exchange for enforced module structure.

## Security implications

Large npm dependency surface: lockfile committed, Dependabot/OSV scanning, minimal dependencies, no install scripts from
unknown packages (`pnpm` `onlyBuiltDependencies` allowlist).

## Cost implications

None locally. Runs on any container host.

## Reversibility

Low. Mitigated by keeping the engine and contracts framework-free so a different API runtime could reuse the contracts.

## Verification criteria

A walking skeleton (web → API → Postgres) builds, lints, type-checks and tests from a clean clone with one command on Windows
in under 5 minutes; CI under 10 minutes.
