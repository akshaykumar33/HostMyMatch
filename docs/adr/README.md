# Architecture decision records

Procedure: [`hmm-adr` skill](../../.claude/skills/hmm-adr/SKILL.md). Template: [`.engineering/templates/adr.md`](../../.engineering/templates/adr.md).
Only the owner moves an ADR to `accepted`. Accepted ADRs are superseded, never rewritten.

| # | Decision | Status | Date |
|---|---|---|---|
| [0001](0001-typescript-monorepo-stack.md) | TypeScript monorepo with Next.js web and NestJS API | accepted | 2026-12-25 |
| [0002](0002-modular-monolith-first.md) | Modular monolith first, with explicit extraction criteria | accepted | 2026-12-25 |
| [0003](0003-postgresql-primary-store.md) | PostgreSQL as the primary transactional store | accepted | 2026-12-25 |
| [0004](0004-tenancy-model.md) | Pooled multi-tenancy with tenant_id and PostgreSQL RLS | accepted | 2026-12-25 |
| [0005](0005-authorization-model.md) | Scoped RBAC in a single in-process authorization package | accepted | 2026-12-25 |
| [0006](0006-identity-provider.md) | Keycloak via standard OIDC locally, IdP-agnostic application | accepted | 2026-12-25 |
| [0007](0007-realtime-transport.md) | Server-Sent Events for live updates, Valkey pub/sub for fan-out | accepted | 2026-12-25 |
| [0008](0008-sport-profiles.md) | Sport profiles as data over one sport-agnostic engine | accepted | 2026-12-26 |
| [0009](0009-theme-system.md) | Theme packs as CSS custom properties | accepted | 2027-01-01 |
| [0010](0010-violet-house-look.md) | A violet house look, with sport themes kept for sport pages | accepted | 2027-01-02 |
| [0011](0011-live-3d-home-page.md) | Three.js and GSAP for a live 3D home page | accepted | 2027-01-02 |
| [0012](0012-one-theme-on-every-page.md) | One quiet theme on every page (supersedes the per-sport themes in 0009 and 0010) | accepted | 2027-01-02 |
| [0013](0013-photos-instead-of-3d.md) | Photos instead of 3D, and one icon family (supersedes the 3D scene in 0011) | accepted | 2027-01-02 |
| [0014](0014-stages-registrations-schedule.md) | Tournament stages, registrations and a schedule in the database | proposed | 2027-01-02 |
| [0015](0015-free-online-hosting.md) | Free online hosting on Vercel, Neon and Auth0 | accepted | 2027-01-02 |
