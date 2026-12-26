# ADR-0008: Sport profiles as data over one sport-agnostic engine

- **Status:** accepted
- **Date:** 2026-12-26 (proposed and accepted by the owner in chat: "yes go ahead")
- **Deciders:** project owner (approver); architect, backend-engineer, product-strategist consulted
- **Related:** D10 (product scope "everything"), `docs/research/sports-landscape-2026-12.md`, P2-006

## Context

HostMyMatch must host every sport and game, from chess to cricket to esports (D10). The engine already
runs five formats (knockout, double elimination, round robin, groups to knockout, Swiss), but it had one
result rule: integer scores, optional best-of and penalties. Real sports differ. Basketball cannot end
level, a tennis match is sets in a best-of series, a chess game is a win, draw or loss, and cricket decides
a tied knockout with a super over. The research found that PlayHQ covers about ten sports on one platform
by configuring "scoring systems, competition formats and rules" per sport rather than writing new code.

## Problem

How should the system represent sport-specific rules without forking the engine for each sport?

## Constraints

- The engine stays pure TypeScript, deterministic and free of I/O (ADR-0001, ADR-0002).
- Results must be validated on the server too (constitution: the frontend is never the authority), so the
  rules must live in a shared package, not in UI code.
- Zero spend; there is no new dependency.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost | Reversibility |
|---|---|---|---|---|
| A. Sport profiles as typed data in the engine package | One engine; a new sport is one entry; the same validation runs in browser and API; testable as a table | Some sports need more than data (cricket NRR needs overs, golf needs holes) and will need new result shapes | None | High: profiles are plain data |
| B. A plugin or strategy class per sport | Unlimited flexibility | Lots of code per sport; behaviour scattered; harder to review | None | Medium |
| C. Configuration stored per tournament (organiser defines all rules) | Maximum freedom | Organisers must understand tie-breaks; easy to make an invalid setup | None | High |
| D. Do nothing (one generic score) | Simplest | Accepts impossible results (tennis 2–2, basketball draws); the product feels generic | None | n/a |

## Decision

Option A. `packages/competition-engine/src/sports.ts` defines `SportProfile`:

- **entry:** how a result is entered: `score` (goals, runs, points), `series` (sets, games or maps,
  validated against best-of) or `outcome` (win, draw or loss).
- **allowsDraw**, **decider** (shoot-out with a sport label such as "Super over", or none), **points**
  (league points rule), **tieBreakers** (ordered), **bestOf** (allowed values) and **defaultBestOf**.
- **recommendedFormats**, **terms** ("Points table", "Bout") and **gaps**: honest notes on what a profile
  does not model yet.

`validateSportResult(profile, result, { knockout, bestOf })` is the single rule check. Tournaments store a
`sport` id; tournaments made before this have none and keep the original rules unchanged.

Organisers may still override format, best-of and group settings within what the profile allows (a light
form of option C). The 16 launch profiles are football, cricket, tennis, badminton, chess, basketball,
hockey, volleyball, kabaddi, table tennis, pickleball, padel, carrom, combat sports, esports and other.

## Rationale

Most sports differ only in a few rules: how a result is written, whether it can be level, how a level knockout is decided, and how a table is ranked. Data captures these exactly and keeps every sport reviewable in one table. Code per sport (option B) would multiply the surface to test for little gain, and leaving all rules to organisers (option C) moves expert decisions onto the people least equipped to make them. The profile is a sensible default that organisers adjust within safe limits, which is how PlayHQ, Smoothcomp and start.gg each work.

## Consequences

- Adding a sport whose results fit the three entry kinds is one data entry plus a test.
- Sports needing richer results (cricket overs for NRR, golf strokes per hole, racing times, set-by-set
  tennis scores, chess Buchholz) need new entry kinds. These are listed in each profile's `gaps`, shown to
  organisers in the rules card, and tracked for R4 (match day).
- Chess league points are stored as 2/1/0, because standings use integers. This ranks exactly like
  1/½/0; the display can halve them later.
- When R2d moves tournaments to the API, the API calls the same `validateSportResult`, so rules cannot
  be bypassed from the browser.

## Security implications

Result validation is part of the integrity boundary for match results (threat model: tampering with results). Because profiles live in the shared engine, the API will enforce the same rules as the browser when tournaments move server-side (R2d). Profiles contain no user data and are not user-editable, so they add no injection surface.

## Cost implications

None. Profiles are static data in an existing package; no service, storage or dependency is added.

## Reversibility

High. Profiles are plain data and tournaments store only a sport id. Removing profiles would fall back to the generic "other" rules, which are the original behaviour.

## Verification criteria

- `pnpm --filter @hostmymatch/competition-engine exec vitest run`: 54 passed, including `sports.test.ts`
  (profile consistency, football penalties, cricket super over, basketball no draws, tennis best-of sets,
  chess outcomes, invalid numbers).
- `pnpm --filter @hostmymatch/web exec playwright test --workers=1`: 26 passed, 2 skipped (auth needs
  services), including cricket, tennis and chess flows on desktop and phone.
