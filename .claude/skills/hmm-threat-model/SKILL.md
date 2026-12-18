---
name: hmm-threat-model
description: Produce a STRIDE threat model for a HostMyMatch feature or component, with HostMyMatch-specific abuse cases (cross-tenant access, result tampering, bracket manipulation, payment abuse, AI tool misuse) and a test for each mitigation. Use for every T3+ change before implementation.
---

# Threat-model procedure

## Steps

1. Copy `.engineering/templates/threat-model.md` to `docs/security/threat-models/<feature>.md`.
2. **Assets:** list data and capabilities. Always consider: tenant data, official match results and rankings,
   payouts and refunds, sessions and API keys, personal data of minors (school events).
3. **Data-flow diagram** in Mermaid with trust boundaries (browser, edge, API, workers, database, third parties).
4. **STRIDE per element.** For each threat: scenario, likelihood, impact, mitigation, **the test that proves it**.
5. **Mandatory abuse cases** to consider every time:
   - A member of tenant A reads or writes tenant B's object by guessing an id (BOLA).
   - A player edits a score they do not own, or replays a confirmed result.
   - A referee's token is used after their assignment ends.
   - A webhook is replayed or forged.
   - An organizer escalates to tenant owner through mass assignment.
   - A prompt injection in event text makes an AI assistant call a tool it should not.
6. **Residual risks:** owner, rationale, review date.
7. Convert each mitigation without an existing test into a registry task.

## Validation

Each row in the STRIDE table has a `Test or evidence` cell that is a path, a test name or a task id.

## Quality gate

Reviewed by architect; no high-impact threat left without mitigation or owner-signed acceptance.

## Expected output

A threat-model document and the follow-up tasks it generated.
