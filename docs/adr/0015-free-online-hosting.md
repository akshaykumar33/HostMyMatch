# ADR-0015: Free online hosting on Vercel, Neon and Auth0

- **Status:** accepted
- **Date:** 2027-01-02
- **Deciders:** project owner (approved the three services on 2027-01-02)
- **Related:** ADR-0005, ADR-0006, P3-022, COST-001

## Context

The website runs on Vercel. The database, the API and sign-in ran only on the owner's computer, so nobody could sign
in or save anything on the public site.

## Problem

Where do the database, the API and sign-in run online, at no cost?

## Constraints

Zero spend. Tenant isolation must work exactly as it does locally. No secret in the repository. The owner asked for
everything on Vercel.

## Alternatives considered

| Option | Strengths | Weaknesses |
|---|---|---|
| A. Neon, API as a Vercel function, Auth0 | All free; one dashboard; PostgreSQL 18 with our own roles and row-level security | Cold starts; Vercel's free plan is for non-commercial use; three providers |
| B. One small server running Docker Compose | Same as local, Keycloak included | Not free for long; we patch and back it up |
| C. Supabase for database and sign-in | One provider | Its sign-in shapes the app around its own model |
| D. Neon Auth for sign-in | One provider fewer | Ties sign-in to the database provider |

## Decision

Option A. Keycloak stays the local provider; online sign-in uses Auth0 through the same standard OpenID Connect code.

- **API:** bundled into one file and served as one function (`services/core-api/scripts/build-vercel.mjs`).
- **Sessions:** kept in the `web_sessions` table online, because each request may reach a different server. Locally
  they stay in memory unless `SESSION_DB_HOST` is set.
- **Setup:** `infrastructure/online/setup.mjs` runs migrations, can add example data, and makes new limited passwords.

## Rationale

It keeps our database rules and API unchanged and costs nothing. Every part speaks a standard protocol.

## Consequences

The first request after a quiet spell is slower. Running the setup script changes the passwords, so the API and the
website must be deployed again afterwards. Commercial use needs a paid Vercel plan.

## Security implications

- The API signs in as `hmm_app` (cannot bypass row-level security). The website signs in as the new `hmm_web`, which
  can reach the sessions table only. The database owner's login is not in either live deployment.
- Session ids are stored as SHA-256 hashes and session contents are encrypted with a key the database never sees.
- Connections to any database that is not local use verified TLS.
- Online, an email address must be confirmed before the API accepts the person, because invitations are tied to email
  addresses. Only a sign-in service on the same computer is excused, since it cannot send the message.
- Example people have no passwords online, so nobody can sign in as them.
- The `security-engineer` review that the repository rules ask for has not been done yet.

## Cost implications

$0 a month on the free plans; see COST-001 in `docs/cost/ledger.md`.

## Reversibility

Easy. The database is plain PostgreSQL (`pg_dump`), the API is still an ordinary Node server, and the sign-in provider
is a set of environment variables. Users would have to sign in again with a new provider.

## Verification criteria

The API answers 401 without a token; `hmm_app` and `hmm_web` hold only the rights listed above online; a person can
sign up, create a club, and see it again from another device.
