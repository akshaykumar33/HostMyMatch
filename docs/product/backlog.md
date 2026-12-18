# MVP backlog v0.1

- **Date:** 2026-12-18 · **Task:** P1-004 · **Source:** [PRD §8](prd.md)
- **Prioritization:** MoSCoW for the MVP slice, ordered by dependency. Assumption: the owner is the only developer,
  working with AI agents, so the slice must stay small. Estimates are deliberately omitted until the stack is decided.
- Stories become registry tasks when Phase 4 starts. IDs: `S-<epic>-<n>`.

## Epic A — Accounts and organizations (Must)

**S-A-1 Sign up and sign in.** As a new user I can create an account and sign in.
- Given a valid email and password, when I sign up, then I receive a verification email and cannot create an organization until verified.
- Given wrong credentials 5 times in 15 minutes, when I try again, then I am rate limited and told when I can retry (no account enumeration).
- Given I sign out, when I use the old session cookie, then it is rejected.

**S-A-2 Create an organization.** As a verified user I can create an organization and become its owner.
- Given I create "Riverdale College", then a tenant is created and I am its owner.
- Given another user in a different organization, when they request any of my organization's private resources by id, then they get 404 (not 403), proven by an automated test.

**S-A-3 Invite members with a role.** As an owner or admin I can invite people by email as admin, event organizer or scorer.
- Given an invite, when it is accepted after 7 days, then it is expired.
- Given an admin, when they try to grant the owner role, then it is refused server-side.

## Epic B — Events and competitions (Must)

**S-B-1 Create and publish an event** with name, dates, time zone, venue text and visibility (draft/public/unlisted).
- Given a draft event, when an anonymous user opens its URL, then they get 404.
- Given a published event, then its public page loads without sign-in and shows competitions.

**S-B-2 Add competitions to an event** (format: single elimination or round robin; entry type: solo or team; capacity; scoring: points, draw allowed or not).
- Given a competition with generated fixtures, when an organizer changes its format, then it is refused until fixtures are cleared and no result is confirmed.

## Epic C — Registration (Must)

**S-C-1 Solo registration** with capacity and optional organizer approval.
- Given capacity 16 and 16 approved entries, when the 17th registers, then they join the waitlist in order.
- Given an approved entry withdraws before fixtures exist, then the first waitlisted entry is promoted and notified.

**S-C-2 Team registration.** A captain registers a team and adds members by invite link.
- Given a team size range 5–7, when the captain submits with 4 members, then registration is incomplete and not eligible for seeding.

**S-C-3 Check-in (Should).** Organizer or participant marks check-in; organizer can remove no-shows before generation.

## Epic D — Competition engine (Must)

**S-D-1 Generate single-elimination bracket** from approved entries with manual or random (seeded, recorded) seeding.
- Given 13 entries, then the bracket has 16 slots, 3 byes to the top 3 seeds in round 1, and no bye after round 1.
- Given the same entries, seed list and random seed, then generation is identical (deterministic).

**S-D-2 Generate round-robin schedule** (circle method).
- Given n entries, then every pair meets exactly once over n−1 rounds (n even) or n rounds with one bye per round (n odd).

**S-D-3 Advancement and standings.**
- Given a confirmed result, then the winner appears in the next match in elimination, or the standings update in round robin, ordered by PRD §6 rule 8.
- Given a withdrawal mid-competition, then elimination awards walkovers and round robin records forfeits per the rules.

## Epic E — Match operations (Must)

**S-E-1 Report a result** (captain, participant, scorer or organizer).
- Given a match not yet started (no entries known), then reporting is refused.
- Given the same report submitted twice (same idempotency key), then one result exists.

**S-E-2 Confirm a result** by the opponent, a scorer or an organizer; only confirmed results advance.
- Given both sides report different scores, then the match is `disputed` and organizers see it in a queue.

**S-E-3 Correct a confirmed result** (organizer only) with a reason; downstream matches that depended on it are flagged and recalculated if not yet played, blocked for manual review if already played.

## Epic F — Public live experience (Must)

**S-F-1 Public bracket and standings** for each public competition, updating within 3 s of confirmation without reload.
- Given 1,000 open spectator pages, then a confirmed result reaches them within 3 s p95 in a local load test.
- Given the live connection drops, then the page shows "reconnecting" and falls back to polling.

**S-F-2 Accessible bracket.** Keyboard and screen-reader navigable bracket with a list view alternative.

## Epic G — Organizer operations (Should)

**S-G-1 Schedule matches manually** with time and court label; participants see "my next match".
**S-G-2 Email notifications** for invitations, registration approval and schedule changes.
**S-G-3 Audit log view** of result reports, confirmations and corrections.

## Could (only if the slice is done early)

- CSV import of participants · export standings as CSV/PDF · scoreboard (TV) mode · Hindi locale.

## Won't (this release)

Payments · native apps · double elimination / Swiss / groups · disputes with evidence uploads · venue optimizer ·
public API · AI features.
