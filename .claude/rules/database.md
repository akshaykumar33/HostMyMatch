---
paths:
  - "data/**"
  - "**/migrations/**"
  - "**/*.sql"
  - "**/schema.*"
---

# Database rules

- Migrations are forward-only, versioned, and reviewed. Each one states its rollback approach.
- Destructive changes use expand → migrate → contract across separate releases.
- Every tenant-owned table has `tenant_id NOT NULL`, an index that starts with it, and RLS (after ADR-0004).
- Primary keys are UUIDv7 (time-ordered) unless an ADR says otherwise. Timestamps are `timestamptz` in UTC.
- Money is stored as integer minor units plus an ISO 4217 currency code. Never floats.
- Add indexes from real query patterns; record `EXPLAIN ANALYZE` evidence for non-trivial queries.
- Seed and test data is synthetic. Never load real personal data.
