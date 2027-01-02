# Cost ledger

Estimates and actuals are kept apart. An estimate is never copied into the actual column.
Actuals come only from the provider's billing data, supplied by the owner.

## Summary

| Period | Estimated | Actual (from billing) | Notes |
|---|---|---|---|
| 2026-12 | $0.00 | $0.00 (no cloud resources created by this project) | Phase 0. Account billing not inspected; the owner should confirm there are no pre-existing charges |

## Entries

| Date | ID | What | Environment | Estimate (monthly) | Worst case if forgotten | Status | Approved by | Teardown verified | Actual |
|---|---|---|---|---|---|---|---|---|---|
| 2027-01-02 | COST-001 | Online database (Neon Free), API on Vercel Hobby, sign-in (Auth0 Free) | online demo | $0.00 on the free plans ([Neon](https://neon.com/pricing), [Vercel](https://vercel.com/docs/plans/hobby), [Auth0](https://auth0.com/pricing), read 2027-01-02) | $0.00 expected while no paid plan is chosen; past the free limits the service is expected to pause. Not confirmed in the billing pages | running (Neon database and API; Auth0 not created yet) | owner, 2027-01-02 | — | not checked |

**Status values:** `proposed` → `approved` → `running` → `torn-down` (or `rejected`).
