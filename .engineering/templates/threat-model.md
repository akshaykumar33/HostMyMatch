# Threat model: <feature or component>

- **Date:** YYYY-MM-DD · **Author:** security-engineer · **Reviewed by:** architect
- **Scope:** what is in and out

## Assets

Data and capabilities worth protecting (for example tenant data, official results, payouts, sessions).

## Actors and entry points

Who can reach the system, from where, with what privileges.

## Data flow and trust boundaries

```mermaid
flowchart LR
  user[Browser] -- HTTPS --> api[Core API]
  api -- SQL + RLS --> db[(PostgreSQL)]
```

## STRIDE analysis

| # | Element | Threat (S/T/R/I/D/E) | Scenario | Likelihood | Impact | Mitigation | Test or evidence | Status |
|---|---|---|---|---|---|---|---|---|

## Abuse cases

Concrete misuse stories, especially cross-tenant access, result tampering and payment abuse.

## Residual risks

Accepted risks, each with an owner signature and review date.
