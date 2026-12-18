# Architecture alternatives (Phase 1)

- **Date:** 2026-12-18 · **Task:** P1-005 · **Owner agent:** architect · **Status:** proposals awaiting the owner

## Forces

| Force | Value | Consequence |
|---|---|---|
| Team | One owner plus AI agents | Operational simplicity beats theoretical scalability |
| Budget | ₹0 cloud until approved | Everything must run locally on 15 GB RAM; managed services are later options, not dependencies |
| Load (MVP design point) | 1,000 orgs, 1,000 concurrent spectators per event | A single well-built app server handles this; no need for distribution |
| Consistency | Results and advancement must be correct and auditable | Strong consistency for writes in one transactional store |
| Real-time | Public updates within 3 s | One-way push is enough for spectators |
| Learning goal | Broad Staff+ exposure | Breadth goes in `labs/`, not in the product |
| Expensive-to-reverse parts | Data model, tenancy model, public contracts, core language | These get ADRs now |

## Decisions and recommendations

| # | Decision | Options weighed | Recommendation | ADR |
|---|---|---|---|---|
| 1 | Core stack and repo | TypeScript monorepo (Next.js + NestJS) · Python (FastAPI) + React · Go API + React · Full-stack Next.js only | **TypeScript monorepo**: Next.js web, NestJS API, shared contracts, pnpm workspaces + Turborepo | [0001](../adr/0001-typescript-monorepo-stack.md) |
| 2 | Architecture style | Modular monolith · Microservices · Serverless functions | **Modular monolith** with enforced module boundaries, pure competition engine package, defined extraction criteria | [0002](../adr/0002-modular-monolith-first.md) |
| 3 | Primary data store | PostgreSQL · MySQL · MongoDB · DynamoDB | **PostgreSQL** | [0003](../adr/0003-postgresql-primary-store.md) |
| 4 | Tenancy model | Pooled + `tenant_id` + RLS · Schema per tenant · Database per tenant | **Pooled with `tenant_id` and PostgreSQL RLS** as defence in depth | [0004](../adr/0004-tenancy-model.md) |
| 5 | Authorization model | Scoped RBAC in app · ReBAC service (OpenFGA/SpiceDB) · Policy engine (Cedar/OPA) | **Scoped RBAC in one in-process package**, backed by RLS; ReBAC and ABAC in labs | [0005](../adr/0005-authorization-model.md) |
| 6 | Identity provider | Keycloak · Ory Kratos/Hydra · Authentik · AWS Cognito · In-app auth library | **Keycloak locally via standard OIDC**, keeping the app IdP-agnostic so production can choose later | [0006](../adr/0006-identity-provider.md) |
| 7 | Real-time transport | SSE · WebSockets · Polling · Managed pub/sub | **SSE** for spectators, fan-out through Valkey pub/sub when there is more than one instance | [0007](../adr/0007-realtime-transport.md) |

## Architecture styles not chosen for the product, and where they are covered

| Style | Why not now | Where it is practised |
|---|---|---|
| Microservices / SOA | One developer; distribution adds partial failure, deployment and observability cost with no load to justify it | `labs/architectures/` service extraction exercise once a criterion from ADR-0002 is met |
| Serverless | Cold starts and per-invocation pricing fit background jobs, not the core API | Candidate for webhooks and scheduled jobs (Phase 6–8 sandbox) |
| Event sourcing (whole system) | High complexity everywhere | Applied **only** to match results inside the engine (append-only result log) |
| Microfrontends | One web team | Lab |
| Cell-based, multi-region, edge | No scale or residency requirement yet | Phase 8+ labs, theory first |

## Evolution path

```mermaid
flowchart LR
  A[Local: one API + web + Postgres + Valkey in Compose] --> B[Public MVP: same, on the cheapest approved host]
  B --> C[Growth: read replicas, CDN, background workers split out]
  C --> D[Scale: extract real-time fan-out and engine workers when a criterion is met]
```

Each arrow requires a measured trigger (ADR-0002 extraction criteria) and a cost gate, not a calendar date.
