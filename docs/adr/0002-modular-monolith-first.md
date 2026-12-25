# ADR-0002: Modular monolith first, with explicit extraction criteria

- **Status:** accepted
- **Date:** 2026-12-18 (proposed) · 2026-12-25 (accepted by the owner)
- **Deciders:** project owner (approver); architect consulted
- **Related:** P1-005, ADR-0001

## Context

The PRD lists about 20 bounded contexts. The team is one person. The MVP design point (1,000 orgs, 1,000 concurrent
spectators per event) fits comfortably on one application server and one database.

## Problem

Should bounded contexts be separate deployable services from the start, or modules in one deployable?

## Constraints

Zero cost; one developer; strong consistency for results; the mandate forbids unnecessary microservices.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. Modular monolith (one deployable, modules with enforced boundaries) | One deploy, one transaction, simple debugging; boundaries still explicit | Discipline needed to keep boundaries; scales as one unit | Lowest everywhere until large scale | Medium: modules can be extracted later |
| B. Microservices from day one | Independent deploy and scale; good learning | Partial failure, distributed transactions, N pipelines, observability cost; a distributed monolith is likely when boundaries are still being discovered | High (many containers, a broker) | Hard to merge back |
| C. Serverless functions | Pay per use, no servers | Cold starts, vendor lock-in, hard local dev, long-lived real-time connections are awkward | Low at tiny scale, unpredictable later | Hard |

## Decision

Option A. Each bounded context is a NestJS module with its own folder, its own tables (prefix or schema), and a public
interface; modules talk only through that interface or through in-process domain events. A lint rule
(dependency-cruiser) fails the build on cross-module imports of internals. Asynchronous work uses a transactional
outbox table so that extraction later does not change semantics.

**Extraction criteria** — a module becomes a service only when at least one is measured and written in an ADR:
1. It needs to scale independently by more than 3× the rest (for example live fan-out during a big final).
2. Its failure must not take down the core (isolation requirement backed by an incident or SLO).
3. It needs a different runtime (Python optimizer, GPU inference).
4. A separate team owns it.

## Rationale

Boundaries are not yet known well; drawing them as modules lets us move them cheaply. The outbox and module interfaces
keep the extraction path open.

## Consequences

Easier: transactions across modules when truly needed, one deployment, one log stream. Harder: we must enforce
boundaries with tooling, not network separation.

## Security implications

One process means one trust zone; authorization must be enforced per module call, not assumed from network position.

## Cost implications

One container plus Postgres and Valkey. Lowest possible hosting cost.

## Reversibility

Medium. Extraction of a well-bounded module is a planned, routine operation.

## Verification criteria

Dependency rules run in CI with zero violations; any module can be listed with its public interface and owned tables;
p95 latency targets in PRD §7 are met in a local load test.
