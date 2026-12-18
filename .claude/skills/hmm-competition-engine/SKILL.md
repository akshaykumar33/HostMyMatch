---
name: hmm-competition-engine
description: Design and implement HostMyMatch competition formats (single and double elimination, round robin, Swiss, groups, leagues, ladders, multi-stage, best-of series) and rule strategies as a pure, deterministic engine with property-based tests. Use for any bracket, seeding, advancement, tie-breaker, standings or rating work.
---

# Competition engine procedure

## Design principles

- **Pure core.** The engine takes a format definition, a rules version, participants and a log of results, and
  returns the derived state (fixtures, standings, advancement). No database, clock or network inside.
- **Event-sourced by nature.** Results are an append-only log; state is a fold over it. This gives deterministic
  replay, auditable corrections and easy testing.
- **Separate strategies.** Format (who plays whom), scoring (how a match is won), ranking (order), tie-breakers,
  eligibility and advancement are independent, versioned strategies composed by configuration.
- **Versioned rules.** A competition stores the rules version it started with; changing rules never rewrites history.

## Steps for a new format

1. Write the format spec in `docs/lld/competition-engine/<format>.md`: inputs, outputs, state machine of a
   match (`scheduled → in-progress → reported → confirmed | disputed → corrected`), edge cases.
2. List invariants first, then code. Minimum set:
   - every participant appears at most once per round;
   - byes are allocated only where the format allows and are deterministic for a given seed;
   - a confirmed result advances exactly one participant (or records a draw where allowed);
   - withdrawals and forfeits produce a valid bracket;
   - standings are a total order after tie-breakers, stable under replay;
   - applying the same result twice is a no-op (idempotency key).
3. Implement as pure functions with explicit seed input for any randomness.
4. Tests: example tests for known brackets (4, 5, 8, 13, 16, 64 participants), fast-check property tests for
   invariants with at least 1,000 runs, and a replay test (state from log == stored state).
5. Complexity note: time and space for generation and for applying one result.

## Validation

```sh
pnpm --filter @hostmymatch/competition-engine test
```

## Quality gate

All invariants covered by property tests; deterministic output for a fixed seed; code-reviewer approval.

## Expected output

Format module, spec, tests, complexity note, coverage update (`ALGO-*` entries).
