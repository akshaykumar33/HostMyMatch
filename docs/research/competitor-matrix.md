# Competitor matrix and opportunity assessment

- **Date:** 2026-12-18 · **Task:** P1-002 · **Source:** [competitors.md](competitors.md) (each cell traces to a profile there)
- Cell key: ● strong / core · ◐ partial or add-on · ○ absent or not found · **?** unverified.
  "Not found" means the first-pass research did not find it, not that the product lacks it.

## Feature matrix

| Capability | Challonge | Toornament | start.gg | Battlefy | FACEIT | CricHeroes | CricClubs | Tourn. Software | Playo | LeagueApps | TeamSnap | SportsEngine | Unstop | Devpost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Multi-sport *and* esports | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ◐ | ● | ◐ | ● | ● | ○ | ○ |
| Bracket formats breadth (SE/DE/RR/Swiss/groups) | ● | ● | ● | ● | ◐ | ◐ | ◐ | ● | ○ | ◐ | ○ | ◐ | ○ | ○ |
| League seasons with standings | ● | ● | ◐ | ◐ | ● | ● | ● | ● | ○ | ● | ◐ | ● | ○ | ○ |
| Sport-specific live scoring | ○ | ○ | ○ | ◐ | ● | ● | ● | ● | ○ | ○ | ○ | ◐ | ○ | ○ |
| Venue / court scheduling | ○ | ○ | ◐ | ○ | ○ | ○ | ◐ | ● | ● | ● | ◐ | ● | ○ | ○ |
| Team, roster, parents, comms | ◐ | ◐ | ◐ | ◐ | ◐ | ● | ● | ◐ | ◐ | ● | ● | ● | ◐ | ◐ |
| Paid registration | ● | ● | ● | **?** | ◐ | ◐ | ● | ◐ | ● | ● | ● | ● | **?** | ○ |
| Judging / rubric scoring | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● |
| Live streaming integration | ○ | ◐ | ● | ◐ | ● | ● | ◐ | ● | ○ | ○ | ◐ | ● | ○ | ○ |
| Public API | ● | ● | ● | **?** | ● | **?** | ◐ (Enterprise) | **?** | ○ | **?** | **?** | **?** | ○ | **?** |
| White label / custom domain | ◐ | ◐ (high tier) | ○ | ● | ◐ | ○ | ◐ | ◐ | ○ | ● | ◐ | ● | ◐ | ● |
| India-first (INR, UPI, regional languages) | ○ | ○ | ○ | ○ | ○ | ● | ◐ | ○ | ● | ○ | ○ | ○ | ● | ○ |
| Free tier for organizers | ● | ● | ● | ● | ● | ● | ● | ○ | ● | ● | ● | ○ | **?** | ◐ |

## Pricing models observed

| Model | Who | Implication for HostMyMatch |
|---|---|---|
| Freemium subscription | Challonge, Toornament, TeamSnap, CricHeroes | Organizers expect a capable free tier |
| Percentage of registrations | start.gg (6%), LeagueApps (~4–5.5%), Eventbrite | Aligns price with value, but visible fees cause backlash (start.gg 2025) |
| Enterprise / white-label quote | Toornament (studio), Battlefy, SportsEngine, Devpost, CricClubs Enterprise | B2B revenue sits here; needs SSO, branding, API, SLAs |
| Hiring-funded | Unstop | Hackathons free to students; employers pay |
| Crowdfunded prize pools | Matcherino | Community money flows through the platform |

## Gaps no single competitor covers well

1. **One engine across sports, esports and judged competitions.** Every product is strong in one family:
   esports brackets (Challonge, start.gg), single-sport scoring (CricHeroes), club admin (TeamSnap, SportsEngine),
   or judged events (Devpost, Unstop). Organizers who run a college fest, a corporate sports day or a multi-sport
   league stitch 3–4 tools together.
2. **India-first operations with global-grade engine.** Indian products (Playo, Hudle, KheloMore, CricHeroes) own booking or
   one sport; global bracket products ignore INR/UPI, GST invoices, regional languages and WhatsApp.
3. **Venue-aware scheduling.** Bracket tools ignore courts, rest times and venue availability; venue apps ignore brackets.
4. **Trustworthy results.** Disputes, evidence, referee confirmation and an auditable correction history are thin or
   absent outside FACEIT and federation software.
5. **Fair, transparent pricing.** The start.gg fee reaction shows organizers want predictable costs.

## Differentiation strategy (prioritized)

| # | Differentiator | Why it can win | Cost to build | Priority |
|---|---|---|---|---|
| 1 | **Universal competition engine** (formats × scoring × ranking strategies; judged rubrics as a format) | Covers the "stitching" pain; hard to copy for single-family incumbents | High, but it is the core anyway | **MVP** |
| 2 | **Multi-event festivals** (one event with many disciplines: sports + esports + hackathon) | Colleges and corporates in India run exactly this | Medium on top of #1 | **MVP-light** (multiple competitions under one event) |
| 3 | **Auditable results**: confirmation, disputes, evidence, append-only correction log | Builds trust for prize money and official rankings | Medium | MVP (confirmation) → v2 (disputes) |
| 4 | **India-first payments and comms**: INR, UPI via a gateway, GST-ready invoices, WhatsApp/SMS notifications, Hindi + regional UI | Underserved by global tools | Medium; regulated areas need care | v2 |
| 5 | **Venue-aware scheduling** with courts, rest constraints and optimisation | Unique combination; ties into Playo/Hudle-style venues later | High (constraint solver) | v2–v3 |
| 6 | **Spectator-grade live experience**: live brackets, scoreboard mode for big screens | Visible, shareable, drives growth | Medium | v2 |
| 7 | **Transparent pricing**: generous free tier, flat event fee or low capped percentage | Counter-positioning against fee backlash | Business decision | Owner decision |

**Not differentiators to chase:** anti-cheat and matchmaking (FACEIT's moat), hiring marketplace (Unstop's), a venue booking
marketplace (Playo's network effects). Integrate or partner instead.

## Market opportunity (qualitative)

No market-size numbers are claimed here: none were verified. The opportunity is argued from observed product gaps above.
A sized market estimate needs sourced data and is listed as an open question.
