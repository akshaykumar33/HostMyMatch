# ADR-0006: Keycloak via standard OIDC locally, IdP-agnostic application

- **Status:** accepted
- **Date:** 2026-12-18 (proposed) · 2026-12-25 (accepted by the owner)
- **Deciders:** project owner (approver); security-engineer consulted
- **Related:** P1-005, starter §12

## Context

The mandate says to prefer established identity software over custom auth, and later needs SSO, SAML, SCIM, MFA and
passkeys. The production host and budget are not decided.

## Problem

Which identity provider handles sign-up, sign-in, MFA and federation?

## Constraints

Zero cost locally; 15 GB RAM machine; must not lock production into one vendor before hosting is decided.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. Keycloak | Full OIDC, SAML, LDAP, MFA, WebAuthn, admin UI; standard and widely taught | JVM, roughly 0.5–1 GB RAM; theming effort; self-host operations | Free / needs a small VM or container / self-hosted cluster | Medium (OIDC standard) |
| B. Ory Kratos + Hydra | Lightweight Go, API-first, passkeys | Two components; build your own UI; fewer enterprise features out of the box | Free / small / Ory Network paid | Medium |
| C. Authentik | Friendly admin, many protocols | Smaller community than Keycloak; Python stack plus Redis | Free / small | Medium |
| D. AWS Cognito | Managed, no ops | Paid beyond its free allowance (verify); AWS lock-in; limited customization; no local emulator parity | n/a locally / per MAU | Hard-ish |
| E. In-app auth library (Auth.js / Better Auth) | Simplest for MVP | We own password storage, MFA, account recovery; weaker enterprise path | Free | Medium |

## Decision

Option A for local development and as the default production candidate. The application speaks **only standard OIDC**
(authorization code + PKCE, refresh rotation) and keeps sessions server-side as opaque, HttpOnly, SameSite cookies, so
switching to Ory, Authentik or Cognito is a configuration change. Keycloak runs only in the `standard` Compose profile.

## Rationale

Covers every capability the mandate lists (OIDC, SAML, MFA, WebAuthn, LDAP, SCIM via extension) with one standard
product, and teaches protocols that transfer to any IdP.

## Consequences

Heavier local stack; Keycloak upgrades and theming are our job if self-hosted in production. The production choice is
revisited with the hosting ADR.

## Security implications

No passwords in our database. Tokens never stored in browser storage. Threat model required for the login, invite and
recovery flows before implementation (T3).

## Cost implications

Free locally (~1 GB RAM). Production cost depends on hosting decision.

## Reversibility

Medium: standard OIDC means users can be migrated; password hashes export is IdP-specific.

## Verification criteria

Sign-up, sign-in, sign-out, MFA enrolment and session revocation work end to end locally; swapping the issuer URL to a
second OIDC provider in a test works without code changes.
