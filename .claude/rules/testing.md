---
paths:
  - "**/*.test.*"
  - "**/*.spec.*"
  - "**/tests/**"
  - "**/test/**"
---

# Testing rules

- Test behaviour and business invariants, not implementation details. One reason to fail per test.
- Tournament engine tests must be deterministic: fixed seeds, fixed clocks, no network.
- Property-based tests for bracket generation and ranking (every participant appears once per round,
  winners advance exactly once, byes only in round one, rankings are a total order).
- Integration tests use real PostgreSQL via Testcontainers, not mocks of the database.
- Never skip, delete or loosen a failing test to get green CI. Fix the code or document a tracked issue.
- Report the exact command run and its real result in the task evidence.
