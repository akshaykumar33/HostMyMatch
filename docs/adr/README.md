# Architecture decision records

Procedure: [`hmm-adr` skill](../../.claude/skills/hmm-adr/SKILL.md). Template: [`.engineering/templates/adr.md`](../../.engineering/templates/adr.md).
Only the owner moves an ADR to `accepted`. Accepted ADRs are superseded, never rewritten.

| # | Decision | Status | Date |
|---|---|---|---|
| [0001](0001-typescript-monorepo-stack.md) | TypeScript monorepo with Next.js web and NestJS API | proposed | 2026-12-18 |
| [0002](0002-modular-monolith-first.md) | Modular monolith first, with explicit extraction criteria | proposed | 2026-12-18 |
| [0003](0003-postgresql-primary-store.md) | PostgreSQL as the primary transactional store | proposed | 2026-12-18 |
| [0004](0004-tenancy-model.md) | Pooled multi-tenancy with tenant_id and PostgreSQL RLS | proposed | 2026-12-18 |
| [0005](0005-authorization-model.md) | Scoped RBAC in a single in-process authorization package | proposed | 2026-12-18 |
| [0006](0006-identity-provider.md) | Keycloak via standard OIDC locally, IdP-agnostic application | proposed | 2026-12-18 |
| [0007](0007-realtime-transport.md) | Server-Sent Events for live updates, Valkey pub/sub for fan-out | proposed | 2026-12-18 |
