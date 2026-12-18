# Implementation roadmap

- **Date:** 2026-12-18 · **Task:** P1-006 · **Status:** proposed; dates are not committed until velocity is measured
- Phases follow starter §34. Each phase ends at an **exit gate**; the next phase starts only when the gate is met or the
  owner waives it in writing.

| Phase | Goal | Exit gate | Depends on |
|---|---|---|---|
| **0 Engineering organization** | Repo, constitution, agents, skills, registries, cost policy | ✅ Checker and 58 tests pass; committed (this session) | — |
| **1 Research and product definition** | Competitors, PRD, backlog, architecture options | Owner reviews PRD, backlog and the decisions list (in progress: drafts done) | 0 |
| **2 Architecture and design** | Accepted foundation ADRs; HLD v1; MVP data model; threat models for auth, tenancy and results; design language and tokens; OpenAPI for MVP | ADR-0001…0007 accepted or revised; HLD, ER model and threat models reviewed | 1 |
| **3 Platform foundation** | Monorepo, Compose `lite`/`standard`, walking skeleton (web → API → Postgres), Keycloak login, tenancy + RLS, authorization package, CI with lint/type/test/secret and dependency scans, OpenTelemetry basics | Clean clone → one command → login works → cross-tenant test suite green in CI | 2 |
| **4 Core MVP (vertical slice)** | Backlog epics A–F: organizations, events, competitions (SE + RR), registration, engine, results, public live bracket | Every Must story's acceptance criteria pass; WCAG check on MVP screens; load test meets PRD §7 | 3 |
| **4b Private beta** *(added)* | 3–5 real organizers run real competitions (hosting approved via cost gate) | Primary metric measured; guardrail held | 4, owner hosting decision |
| **5 Advanced experience** | Double elim, Swiss, groups, scheduling with courts, disputes, notifications, scoreboard mode, PWA offline scoring, Hindi | Per-feature DoD | 4b |
| **6 Business ecosystem** | Payments (sandbox → live), subscriptions, venues, sponsorship, public API, webhooks | Payment threat model; idempotency and reconciliation tests | 5 |
| **7 Distributed systems** | Extract a module only if an ADR-0002 criterion is met; messaging, workflow engine, chaos experiments | Extraction ADR with measurements | 6 |
| **8 AWS and platform engineering** | Approved sandbox exercises, IaC, Kubernetes lab, GitOps, cloud security | Ledger entries reconcile; teardown verified | cost gate approvals |
| **9 Data engineering** | Analytics, CDC, warehouse lab, data quality | Data contracts and lineage for MVP events | 4 |
| **10 AI and intelligence** | Scheduling optimizer, rules RAG, organizer copilot with human approval | Eval beats non-AI baseline within budget | 5, 9 |
| **11 Production hardening** | Performance, security, accessibility, DR drills, release validation | Release validation report | 4b onward, continuous |
| **12 Continuous expansion** | Labs and coverage growth | Coverage gap analysis each quarter | — |

## Labs in parallel

Labs run alongside product phases when they do not block the critical path. Suggested order, each tied to an upcoming
product decision: (1) PostgreSQL isolation levels and RLS bypass attempts → before Phase 3 tenancy;
(2) SSE vs WebSockets → before Phase 4 live pages; (3) RBAC vs OpenFGA vs Cedar on the MVP permission matrix → Phase 3;
(4) bracket engine in Rust/WASM vs TypeScript → after Phase 4.

## Critical path

Owner decisions on ADRs (P2-001) → walking skeleton → tenancy + authorization → competition engine → results flow →
public live bracket. Everything else can slip without delaying the first usable slice.
