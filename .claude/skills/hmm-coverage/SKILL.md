---
name: hmm-coverage
description: Update and audit the HostMyMatch engineering coverage registry (.engineering/coverage/coverage.json) and regenerate the human-readable report. Use when a concept moves status (researched, designed, implemented, tested, benchmarked), when planning labs, or when asked about engineering coverage or gaps.
---

# Coverage procedure

## Entry shape

```json
{
  "id": "AUTHZ-RLS",
  "domain": "security",
  "concept": "PostgreSQL row-level security for tenant isolation",
  "technologies": ["PostgreSQL"],
  "productUseCase": "Enforce tenant_id scoping below the application layer",
  "track": "product",
  "status": "designed",
  "evidence": ["docs/adr/0004-tenancy-model.md"],
  "aws": "RDS / Aurora PostgreSQL",
  "cost": "none locally",
  "learningObjectives": ["Explain RLS policy evaluation and its bypass risks"],
  "gaps": "Not implemented yet"
}
```

- `track`: `product` · `lab` · `theory`
- `status` (ordered): `identified`, `researched`, `designed`, `planned`, `implemented`, `tested`, `benchmarked`,
  `reviewed`, `production-ready`, plus `deferred` and `not-applicable`.

## Rules

- `implemented` or later **requires** at least one evidence entry that is an existing file path or a
  `cmd:` record. The checker enforces this.
- A concept named only in docs stays at `researched` or `designed`.
- `theory` track entries may not go beyond `researched` (theory-only status is explicit, never implied).

## Steps

1. Edit the entry (or add one; ids are `DOMAIN-SHORTNAME`, uppercase).
2. Run `node scripts/engineering/check.mjs` — it validates entries and rewrites `docs/engineering-coverage/report.md`.
3. For a gap analysis, read the report's per-domain counts and pick concepts with a product use case first.

## Quality gate

`node scripts/engineering/check.mjs` exits 0, and the knowledge-steward agrees each status matches its evidence.

## Expected output

Valid registry, regenerated report, short note of what moved.
