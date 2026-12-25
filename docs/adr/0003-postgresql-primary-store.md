# ADR-0003: PostgreSQL as the primary transactional store

- **Status:** accepted
- **Date:** 2026-12-18 (proposed) · 2026-12-25 (accepted by the owner)
- **Deciders:** project owner (approver); data-engineer, architect consulted
- **Related:** P1-005, ADR-0004

## Context

Core data is relational: organizations → events → competitions → entries → matches → results, with strong integrity
needs (a result advances exactly one participant) and audit history.

## Problem

Which database holds the authoritative transactional data?

## Constraints

Zero cost locally; must support tenant isolation, transactions, JSON for flexible rule configs, and full-text search
for MVP discovery.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. PostgreSQL 17/18 | ACID, RLS, JSONB, FTS, pgvector later, mature tooling | Vertical scaling limits far beyond MVP need | Free / small RDS or self-hosted / replicas then partitioning | Hard (data) |
| B. MySQL | Mature, widely hosted | No RLS; weaker JSON and extensions | Free / similar | Hard |
| C. MongoDB | Flexible documents | Multi-document transactions and relational integrity are weaker fits for brackets; no RLS | Free / Atlas free tier limits | Hard |
| D. DynamoDB | Serverless, scales | Access patterns must be known up front; local emulator differs from AWS; hard for ad-hoc organizer queries | Free locally / pay per request | Very hard |

## Decision

Option A, using the current stable major version (verified at implementation time). UUIDv7 keys, `timestamptz` UTC,
money as integer minor units. Valkey for cache and pub/sub only, never as a source of truth. Other stores
(ClickHouse, OpenSearch, Neo4j, DynamoDB) are evaluated in labs and adopted only through a new ADR.

## Rationale

It satisfies every MVP requirement in one system, including RLS for ADR-0004 and FTS for event discovery.

## Consequences

Easier: one backup, one consistency model. Harder: analytics at scale will need a separate OLAP store later (CDC lab).

## Security implications

RLS policies, least-privilege database roles (app role cannot bypass RLS; migrations use a separate role), TLS in transit
when hosted, encrypted storage at rest.

## Cost implications

Free locally in Docker. Hosted cost decided with the MVP hosting decision.

## Reversibility

Low; data model is the most expensive thing to change. Contracts do not expose database details.

## Verification criteria

Integration tests run against real PostgreSQL (Testcontainers); RLS negative tests pass; slow-query log empty at the
PRD §7 load point.
