# ADR-0014: Tournament stages, registrations and a schedule in the database

- **Status:** proposed
- **Date:** 2027-01-02
- **Deciders:** project owner (approver), data-engineer, architect
- **Related:** P3-020, ADR-0005 (roles), ADR-0008 (sport profiles). Needs migration 0004.

## Context

The owner's brief asks hosts to take registrations, approve or reject them, and schedule matches on courts. It also asks for
clear stages, from draft to archived. Today a tournament is created with its final list of entrants and has no stage.

## Problem

Where do the stage, the registrations and the schedule live, without breaking tournaments that already exist?

## Constraints

- The brief keeps the database as it is unless a needed change is approved. This is that request.
- Every row belongs to one club and is kept apart from other clubs in the database itself, as today.
- No cost, and no real personal data in examples.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. New columns and tables, nothing changed | Checked by the database, old data untouched | One migration to review | 0 / 0 / 0 | Drop what was added |
| B. Keep it all in the `settings` field | No migration | No checks, and two people saving at once lose data | 0 / 0 / 0 | Hard to untangle |
| C. Do nothing | No work | No registrations or schedule | 0 / 0 / 0 | Not needed |

## Decision

Option A, in one migration that only adds:

- `tournaments.stage`: draft, registration open, registration closed, draw published, in progress, completed or archived, and a
  separate `paused` or `cancelled` mark. Existing tournaments get the stage their results show.
- `registrations`: a tournament, a name, a status (waiting, approved, rejected, withdrawn), who decided and when. Approved
  registrations become entrants when the draw is published.
- `courts` for a club, and `match_slots`: a match, a court, a start time and a referee. One court cannot hold two matches at the
  same start time.
- `tournament_events`: an append-only record of every stage change and decision.

Owners, admins and organizers manage all of this. Scorers can read it. In this step organizers enter registrations
themselves. Letting the public register needs a separate decision, because it stores details of people who have no account.

## Rationale

It is the smallest change that gives hosts real stages and schedules, and the database can refuse bad data.

## Consequences

Creating a tournament with a full list of entrants keeps working and skips to "draw published". The API gains new addresses and
none of the present ones change.

## Security implications

New tables get the same club isolation as the others, with tests that another club sees nothing. Names are the only personal
data stored. The security-engineer role should review the new permissions.

## Cost implications

0 now, 0 monthly.

## Reversibility

Easy until it is used: drop the new tables and columns. After that, export the registrations first.

## Verification criteria

Migration runs on a database with existing tournaments and changes none of their results. Isolation tests pass for every new
table. An organizer can take a tournament from draft to completed in the browser.
