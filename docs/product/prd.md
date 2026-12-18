# HostMyMatch — Product Requirements Document v0.1

- **Status:** draft for owner review · **Date:** 2026-12-18 · **Task:** P1-003 · **Owner agent:** product-strategist
- **Inputs:** [starter mandate](../../.engineering/prompts/starter.md) §2, §10, §11 · [competitor matrix](../research/competitor-matrix.md)

## 1. Problem

```
Who:        An organizer running a multi-discipline event — a college fest, corporate sports day,
            community league or esports night — typically a volunteer or small team.
Goal:       Get participants registered, fixtures generated, results recorded and standings
            published, without chaos on the day.
Obstacle:   Each tool covers one family: bracket sites for esports, single-sport scoring apps,
            club admin suites, or hackathon judging platforms. They stitch 3–4 tools together
            with spreadsheets and WhatsApp, and results get disputed or lost.
Evidence:   ASSUMPTION. Supported indirectly by the product gaps in the competitor matrix.
            No user interviews have been done. Validating this is the first product task (P1-009).
Cost:       Organizer time, participant frustration, disputed results, no reusable history.
```

## 2. Vision

One competition operating system for any format — sports, esports, judged events — that an organizer can run from
phone or laptop, with results players trust and pages spectators want to share. Built multi-tenant from day one so
clubs, institutions and enterprises can run their own branded space.

## 3. Target users and personas

| Persona | Context | Top need | Segment |
|---|---|---|---|
| **Priya, college fest coordinator** | Runs 12 competitions over 3 days with a student team | Run many competitions under one event; volunteers enter scores on phones | B2C / B2B (institution) |
| **Arjun, community esports organizer** | Weekly Valorant and BGMI cups in a Discord server | Fast brackets, check-in, self-reported results with confirmation | B2C |
| **Meera, corporate HR / engagement lead** | Annual inter-department sports and games week | Teams by department, fixtures across venues, leaderboard for leadership | B2B |
| **Coach Rahul, club league admin** | Runs a season-long amateur football league | Round-robin season, standings, team rosters | B2C / B2B (club) |
| **Sam, player or captain** | Plays in several events | Register a team, see when and where they play, report scores | End user |
| **Spectator** | Parent, fan, colleague | Live bracket and scores without signing in | End user |
| **Referee / scorer** | Volunteer at a court or table | Enter scores quickly and correctly, offline-tolerant | End user |

## 4. Product modules (bounded contexts)

All 20 modules from starter §10 are kept as the long-term map. Each is assigned a target release.
MVP = first usable vertical slice.

| Module | MVP | Later |
|---|---|---|
| Identity and access | Email + password via IdP, OIDC, sessions, basic MFA option | Passkeys, SSO/SAML, SCIM, device management |
| Organizations and multi-tenancy | Organizations, members, invitations, tenant isolation | Workspaces, branding, custom domains, plans |
| Event management | Create, publish, public event page, multiple competitions per event | Templates, recurring events, discovery, ticketing |
| **Competition engine** | **Single elimination, round robin**, seeding, byes, withdrawals | Double elimination, Swiss, groups → playoffs, leagues, ladders, best-of, custom |
| Sports and game rules | Score model: points-based win/loss/draw per competition | Versioned rule strategies per sport/game, tie-breaker packs |
| Teams and participants | Individual and team entries, rosters, captain | Transfers, eligibility, substitutes, stats |
| Registration | Free registration, approval, capacity, waitlist, check-in | Entry fees, team invites by link, custom forms |
| Scheduling | Manual times and venue/court labels; time zones | Conflict detection, optimizer, availability |
| Match operations | Report result → opponent or organizer confirms → standings update; organizer correction with audit | Referee assignment, disputes with evidence, penalties |
| Rankings | Competition standings with tie-breakers | Elo/Glicko, seasonal and cross-event rankings |
| Live experience | Public bracket and standings auto-refresh (live updates) | Timelines, scoreboard mode, streaming embeds |
| Communication | Transactional email (invites, schedule changes) | WhatsApp/SMS/push, announcements, chat |
| Administration | Org admin settings, audit log view | Platform admin, moderation, feature flags console |
| Payments, venues, sponsorship, community, analytics, developer ecosystem, intelligence | — | Phases 5–10 |

## 5. Roles (MVP)

Full role catalogue is in starter §11. MVP implements a **scoped RBAC** subset, enforced server-side:

| Role | Scope | Can |
|---|---|---|
| Organization owner | Organization | Everything in the org, including members and deletion |
| Organization admin | Organization | Manage events, competitions, members (not owner) |
| Event organizer | Event | Manage that event's competitions, registrations, results |
| Scorer | Competition | Report and confirm results for assigned competitions |
| Captain | Team (entry) | Manage roster, report own team's results |
| Participant | Entry | View, report own results where allowed |
| Spectator (anonymous) | Public event | Read public pages only |

## 6. Key business rules (MVP)

1. A competition belongs to exactly one event, an event to exactly one organization (tenant).
2. A competition's format, size limits and scoring rules are **locked when the bracket is generated**; changes after that
   require regenerating, which is only allowed before any result is confirmed.
3. A result is `reported` → `confirmed` (by the opponent, a scorer or an organizer) or `disputed`. Only confirmed results
   advance participants or change standings.
4. Confirmed results can be corrected only by an organizer; the original and the correction are both kept with who and why.
5. Reporting the same result twice is a no-op (idempotent).
6. Withdrawal before a match → opponent advances by walkover (elimination) or the match is recorded as a forfeit
   with the format's forfeit score (round robin).
7. Byes in single elimination are given to the top seeds in round one only.
8. Round-robin standings order: points (win 3 / draw 1 / loss 0 by default, configurable), then head-to-head, then score
   difference, then score for, then drawing of lots recorded by the organizer.
9. All times are stored in UTC and shown in the event's time zone, with the viewer's local time on hover/tap.
10. Personal data of participants under 18 is visible only to organizers of their event.

## 7. Non-functional requirements (MVP targets)

| Area | Target |
|---|---|
| Availability | 99.5% monthly for public pages once hosted (MVP host decided by ADR) |
| Latency | API p95 < 300 ms for reads, < 500 ms for result reporting at 50 concurrent organizers |
| Live freshness | Confirmed result visible on public bracket within 3 s (p95) |
| Scale (MVP design point) | 1,000 organizations, 10,000 competitions, 1,000 concurrent spectators on one event |
| Bracket size | Up to 1,024 entries per elimination bracket; 64 per round robin |
| Security | OWASP ASVS L2 for auth and access control; zero cross-tenant reads in automated tests |
| Accessibility | WCAG 2.2 AA on all MVP screens |
| Devices | Usable from 360 px phones to 1920 px desktops; public bracket readable on a TV (scoreboard mode later) |
| Localization | English at MVP with i18n keys everywhere; Hindi as the first additional locale (v2) |
| Privacy | Data minimization; export and delete own account (DPDP/GDPR readiness, no compliance claim) |
| Cost | ₹0 cloud cost during development; MVP hosting budget set by owner (open decision) |

## 8. MVP scope: the first vertical slice

> **An organizer creates an organization and an event, adds a single-elimination or round-robin competition,
> participants register (solo or team), the organizer generates the bracket, results are reported and confirmed,
> and anyone can follow the live public bracket and standings.**

### Out of scope for MVP (said explicitly)

Payments and entry fees · mobile native apps (responsive web/PWA only) · double elimination, Swiss, groups · venue
optimization · disputes with evidence (only confirm/correct) · notifications beyond email · custom domains and
branding · public API and webhooks · AI features · ticketing · sponsorship.

## 9. Success metric

- **Primary:** number of competitions that reach a **completed** state (all matches confirmed) per month, from organizers
  outside the project. First check: 8 weeks after the MVP is hosted.
- **Guardrail:** zero incidents of a wrong winner advancing or a cross-tenant data exposure.
- **Kill / rethink signal:** fewer than 5 completed competitions from external organizers 8 weeks after launch despite
  outreach — revisit the problem hypothesis before adding features.

## 10. Open product questions (for the owner)

See [`.engineering/progress/decisions.md`](../../.engineering/progress/decisions.md). The key ones: launch market (India
first vs global), first segment (college fests vs community esports vs corporate), pricing model, MVP hosting budget, and
whether to interview 5–10 organizers before building (recommended).
