# Threat model: tenancy, identity and result integrity (R2)

- **Date:** 2026-12-25 · **Author:** security-engineer · **Reviewed by:** architect
- **Scope:** organizations (tenants), memberships and roles, invitations, tournaments and results stored in PostgreSQL,
  the core API, and sign-in through Keycloak over OIDC. **Out of scope:** payments, uploads, public registration (R3),
  live updates (R4).
- **Decisions this rests on:** ADR-0003 (PostgreSQL), ADR-0004 (pooled tenancy with RLS), ADR-0005 (scoped RBAC),
  ADR-0006 (Keycloak via OIDC).

## Assets

| Asset | Why it matters |
|---|---|
| Each organization's tournaments, entrants and results | Cross-tenant exposure is the worst failure for a B2B product |
| Official results and standings | Tampering changes who wins, and prize money may follow |
| Memberships and roles | Control over everything else |
| Sessions and tokens | Impersonation |
| Entrant personal data (names; minors at school events) | Privacy, India DPDP Act readiness |

## Actors and entry points

Anonymous visitor (public pages) · signed-in user with no membership · member with a role (owner, admin, organizer,
scorer) · invited person holding an invite link · operator with database access · the API process itself.
Entry points: the web app, the API, the Keycloak login pages, invite links, the database port (local only).

## Data flow and trust boundaries

```mermaid
flowchart LR
  browser[Browser] -- HTTPS, session cookie --> web[Next.js web]
  web -- OIDC code + PKCE --> kc[Keycloak]
  web -- bearer access token --> api[Core API]
  api -- verifies token signature, issuer, audience --> kc
  api -- "SET LOCAL app.tenant_id, app.user_id" --> db[(PostgreSQL, RLS on)]
  subgraph trust[Server-side trust boundary]
    api
    db
  end
```

The browser is never trusted for identity, tenant or role. The API derives all three from the verified token and the
memberships table. The database enforces tenant isolation again with RLS, as the API's own database role, which cannot
bypass RLS.

## STRIDE analysis

| # | Element | Threat | Scenario | Likelihood | Impact | Mitigation | Test or evidence | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | API | **E**levation (BOLA) | Member of org A requests a tournament id from org B | High | Critical | Tenant from the token, never the request; every query tenant-scoped; RLS | `data/tests/rls.test.ts` "cannot read another tenant's rows" | R2a |
| 2 | DB | **I**nformation disclosure | A query forgets the tenant filter | Medium | Critical | RLS default deny: no `app.tenant_id` set means zero rows | `rls.test.ts` "no tenant set, no rows" | R2a |
| 3 | DB | **T**ampering | Insert a row claiming another tenant's id | Medium | Critical | RLS `WITH CHECK` on insert and update | `rls.test.ts` "cannot write into another tenant" | R2a |
| 4 | DB | **E**levation | App connects as owner or superuser and bypasses RLS | Medium | Critical | Separate roles: migrator owns tables, `hmm_app` is NOBYPASSRLS and not owner; `FORCE ROW LEVEL SECURITY` | `rls.test.ts` "app role cannot bypass RLS" | R2a |
| 5 | API | **S**poofing | Forged or expired token, wrong issuer or audience | Medium | High | Verify JWT signature against Keycloak JWKS, issuer, audience, expiry | API auth tests | R2b |
| 6 | API | **E**levation (vertical) | Scorer promotes self to admin; admin grants owner | Medium | High | Role changes checked server-side; only owners grant owner; at least one owner always | `packages/authorization` tests | R2b |
| 7 | Invites | **S**poofing | Invite link reused, guessed or used after expiry | Medium | High | 32-byte random token, stored hashed, single use, 7-day expiry, bound to email | Invitation tests | R2b |
| 8 | Results | **T**ampering | Edit a confirmed result to change the winner | Medium | High | Results append-only with author and reason; corrections are new rows; engine re-derives standings | Schema: `results` has no update path for the app role | R2a (schema) |
| 9 | Results | **R**epudiation | "I never reported that score" | Medium | Medium | Every result row stores `reported_by` and `reported_at`; audit log | Schema columns | R2a (schema) |
| 10 | Web | **S**poofing (CSRF) | Cross-site form posts using the session | Low | High | SameSite=Lax cookies, bearer tokens to the API, Origin check on mutations | R2c tests | R2c |
| 11 | Web | **I**nformation disclosure (XSS) | Entrant names with script payloads | Medium | High | React escaping; no `dangerouslySetInnerHTML`; CSP | Lint rule + e2e payload test | R2c |
| 12 | API | **D**enial of service | Huge brackets or floods of result posts | Low | Medium | Entrant cap (128), body size limits, rate limit per user | API tests | R2b |
| 13 | DB | **I**nformation disclosure | Operator dumps personal data | Low | Medium | Least-privilege roles, no real personal data in dev, retention policy | `.claude/rules/database.md` | Ongoing |

## Abuse cases (HostMyMatch-specific)

1. **Cross-tenant read by id guessing.** UUIDv7 ids are not secrets; protection is RLS plus scoping (threats 1 to 3),
   never id obscurity.
2. **Result tampering by a losing captain.** Only scorers and organizers of that tournament can report. Every report is
   attributed, and corrections never overwrite (threats 8, 9).
3. **Self-promotion.** A scorer edits their own membership (threat 6).
4. **Invite hijack.** A forwarded invite link is used by someone else (threat 7: bound to the invited email).
5. **AI tools (future).** Out of scope for R2. Any future agent acts as a user with its own role, never as a superuser.

## Residual risks

| Risk | Owner | Review |
|---|---|---|
| Local Keycloak and Postgres use development credentials from `.env.example`; never reuse them in any hosted environment | owner | Before any deployment (cost gate) |
| Pattern-based guard hooks are a seatbelt, not a sandbox | owner | Quarterly |
