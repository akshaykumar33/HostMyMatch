# ADR-0004: Pooled multi-tenancy with tenant_id and PostgreSQL row-level security

- **Status:** accepted
- **Date:** 2026-12-18 (proposed) · 2026-12-25 (accepted by the owner)
- **Deciders:** project owner (approver); architect, security-engineer, data-engineer consulted
- **Related:** P1-005, ADR-0003, ADR-0005

## Context

Every organization is a tenant. Cross-tenant exposure is the worst-case failure for a B2B product. Thousands of small
tenants are expected; a few large ones may later want isolation guarantees.

## Problem

How is tenant data separated?

## Constraints

Zero cost; one database to operate; must allow a later "dedicated" tier for enterprise customers.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. Pooled tables with `tenant_id` + RLS | One schema, cheap per tenant, simple migrations; RLS catches app bugs | Noisy neighbours; RLS must be set per transaction correctly | Lowest | Medium |
| B. Schema per tenant | Stronger logical separation | Migrations × N schemas; connection and catalog bloat with thousands of tenants | Medium | Hard |
| C. Database per tenant | Strongest isolation, per-tenant restore | Operationally heavy, expensive, impractical for many small tenants | High | Hard |

## Decision

Option A. Every tenant-owned table has `tenant_id NOT NULL`, composite indexes leading with it, and an RLS policy
`tenant_id = current_setting('app.tenant_id')::uuid`. The API sets `app.tenant_id` with `SET LOCAL` inside each
transaction from the **verified session**, never from request input. The application role is not the table owner and
cannot bypass RLS. Public pages read through explicitly public views. A "dedicated" enterprise tier (option C) stays
possible later by routing a tenant to its own database.

## Rationale

Cheapest and simplest to operate, with two independent layers (app scoping + RLS) so one bug does not leak data.

## Consequences

Every query path must run inside a tenant-scoped transaction; connection pooling must use transaction mode carefully
(`SET LOCAL` only). Cross-tenant platform admin features need a separate, audited role.

## Security implications

Mitigates BOLA/IDOR across tenants. Threats: forgetting `SET LOCAL` (mitigated by default-deny policies: no setting → no
rows), superuser connections bypassing RLS (forbidden for the app), leaks through public views (reviewed).

## Cost implications

None beyond one database.

## Reversibility

Medium: moving a tenant out to its own database is possible because every row carries `tenant_id`.

## Verification criteria

An automated suite attempts reads and writes of another tenant's objects through every endpoint and directly in SQL with
the app role; all must fail. Run in CI on every PR.
