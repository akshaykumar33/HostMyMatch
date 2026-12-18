---
paths:
  - "services/**"
  - "apps/**/api/**"
  - "packages/authorization/**"
  - "packages/validation/**"
  - "infrastructure/**"
  - "**/*auth*"
  - "**/*payment*"
  - "**/*webhook*"
  - "**/*upload*"
---

# Security rules (server, auth, payments, infrastructure)

- Every handler resolves the actor and the tenant **from the verified session/token**, never from the
  request body, query string or a client header.
- Authorization is checked **server-side, per resource**, through the single authorization package
  (`packages/authorization`). No ad-hoc `if (user.role === ...)` in handlers.
- Every query on tenant-owned data filters by `tenant_id` (and the database enforces it with RLS once
  ADR-0004 is accepted). Add a cross-tenant negative test with every new endpoint.
- Validate input with a schema at the boundary (Zod/Pydantic). Reject unknown fields to stop mass assignment.
- Use parameterized queries only. No string-built SQL.
- Outbound HTTP to user-supplied URLs goes through an allowlist (SSRF).
- Webhooks: verify signature and timestamp, reject replays, process idempotently by event id.
- Uploads: size limit, content sniffing, random storage names, never served from the app origin.
- Errors returned to clients carry a code and a correlation id, never stack traces or SQL.
- Log security events (login, permission denied, role change) without secrets or full tokens.
- Changes to authn, authz, payments, crypto or secrets need the `security-engineer` agent's review.
