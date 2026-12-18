---
name: hmm-adr
description: Write or supersede a HostMyMatch architecture decision record with all required fields (context, alternatives, cost, security, reversibility, verification). Use whenever a decision affects stack, data stores, boundaries, tenancy, identity, deployment or anything hard to reverse.
---

# ADR procedure

## Steps

1. Find the next number: highest `docs/adr/NNNN-*.md` + 1 (zero-padded to 4). Numbers are never reused.
2. Copy `.engineering/templates/adr.md` to `docs/adr/NNNN-kebab-title.md`.
3. Fill **every** section. Alternatives table needs at least two real options plus "simplest / do nothing".
   Cost column covers local, MVP and scale. Cite official docs or measurements; mark guesses as estimates.
4. Status starts as `proposed`. Only the owner moves it to `accepted`.
5. Add the ADR to `docs/adr/README.md` (the index) and link it from the task (`adrs` field).
6. To change an accepted decision: write a new ADR, set the old one to `superseded by ADR-NNNN`. Do not
   rewrite the old one's content.

## Prerequisites

The problem is real and current, and the requirement driving it is written down.

## Example

`docs/adr/0002-modular-monolith-first.md` (proposed in Phase 1).

## Quality gate

- `node scripts/engineering/check.mjs` passes (it checks ADR numbering and required headings).
- Security-engineer has commented on the Security implications section for T3+/T4 decisions.

## Expected output

An ADR file in `proposed` state, an updated index, and a question to the owner asking for acceptance.
