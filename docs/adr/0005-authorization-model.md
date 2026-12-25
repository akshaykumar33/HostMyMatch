# ADR-0005: Scoped RBAC in a single in-process authorization package

- **Status:** accepted
- **Date:** 2026-12-18 (proposed) · 2026-12-25 (accepted by the owner)
- **Deciders:** project owner (approver); security-engineer, architect consulted
- **Related:** P1-005, ADR-0004, PRD §5

## Context

Users hold different roles in different scopes (organization, event, competition, team). The mandate asks for many
authorization models to be covered; the product needs one coherent, testable model.

## Problem

Which authorization model and enforcement point does the product use?

## Constraints

Server-side, default deny, testable without a network; must express "captain of this team", "scorer for this competition".

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. Scoped RBAC in an in-process package (`can(actor, action, resource)`), role assignments in Postgres | Simple, fast, fully testable, no extra service | Relationship-heavy rules (team membership chains) need care | None | Medium (behind one interface) |
| B. ReBAC service (OpenFGA / SpiceDB) | Expresses relationships natively; Zanzibar model | Extra service, consistency between two stores, operational cost for a solo dev | One more container; hosted options cost | Medium |
| C. Policy engine (Cedar / OPA) | Declarative policies, ABAC conditions | Policy language to learn; data must be fed to the engine | Low | Medium |

## Decision

Option A, behind a single interface in `packages/authorization`, so B or C can replace the implementation later without
touching handlers. Role assignments are rows scoped to `(tenant, scope_type, scope_id)`. Every handler calls the package;
a test enforces that each route declares a permission. ReBAC (OpenFGA) and ABAC (Cedar) are implemented as **labs** against
the same permission matrix for comparison.

## Rationale

Simplest model that meets MVP roles, with RLS (ADR-0004) as a second layer and a clean seam for evolution.

## Consequences

Easier: unit tests for every role × action. Harder: complex sharing rules later may justify moving to ReBAC (revisit trigger:
more than ~5 relationship hops in rules, or delegated sharing across tenants).

## Security implications

Default deny; separation of duties (a scorer cannot confirm their own reported result alone); audit log for role changes;
horizontal and vertical escalation tests in CI.

## Cost implications

None.

## Reversibility

Medium, by design of the interface.

## Verification criteria

Generated permission matrix (role × action) matches tests; escalation tests pass; no route without a declared permission.
