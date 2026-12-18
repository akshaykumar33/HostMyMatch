---
paths:
  - "infrastructure/**"
  - "**/*.tf"
  - "**/docker-compose*.yml"
  - "**/compose*.yaml"
  - ".github/workflows/**"
---

# Infrastructure and cost rules

- Zero cloud spend is authorized. `plan`/`synth` are allowed; `apply`/`deploy` need an approved cost
  estimate recorded in `docs/cost/ledger.md`.
- Every cloud resource carries tags: `project=hostmymatch`, `env`, `owner`, `expires-on` (sandbox).
- No NAT gateways, EKS, MSK or always-on load balancers without an ADR and approval.
- Local services run under Compose profiles; nothing heavy starts by default.
- Containers: pinned image digests, non-root user, read-only filesystem where possible, healthchecks.
- CI actions are pinned to commit SHAs. Workflow `permissions:` default to `contents: read`.
- Cloud auth from CI uses OIDC short-lived roles, never long-lived access keys.
