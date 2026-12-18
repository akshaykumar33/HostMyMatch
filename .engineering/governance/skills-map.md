# Skills map

Starter §7 lists about 60 skill areas. Writing 60 thin skills would violate its own rule against empty
placeholders, so each area is covered by exactly one of:

- **Project skill** (`.claude/skills/hmm-*`): procedures specific to HostMyMatch.
- **Global skill** (installed for the owner in `~/.claude/skills`, plus plugin skills): general expertise.
  These are available in this project but are **not versioned in this repo**; anyone cloning it without them
  falls back to the agent instructions and the constitution.
- **Gap**: no skill yet. A project skill is written when the phase that needs it starts.

| Area | Covered by | Notes |
|---|---|---|
| Product research, competitor analysis | `hmm-competitor-research`, `product-manager` | |
| Requirements, PRD, user stories, acceptance criteria | `product-manager`, `ux-research` | PRD format in `docs/product/prd.md` |
| Domain modelling, DDD | `software-architect` | **Gap:** HostMyMatch context-map skill (Phase 2) |
| HLD, LLD, C4, UML | `software-architect`, `engineering:system-design`, `artifact-diagramming` | |
| ADRs, RFCs | `hmm-adr`, templates | |
| Capacity planning, cost estimation | `hmm-cost-gate`, `performance-engineer` | **Gap:** capacity model skill (Phase 2) |
| API design | `api-designer` | |
| Database design, migrations, query optimization | `data-engineer`, `performance-engineer` | |
| Multi-tenancy | constitution §4, `.claude/rules/security.md` | **Gap:** tenancy skill after ADR-0004 |
| Authentication, authorization | `security-engineer` | **Gap:** authz-policy skill after ADR-0005 |
| Frontend, design systems, responsive, accessibility | `ui-design`, `design-system-architect`, `responsive-design`, `accessibility`, `typography`, `motion-design` | |
| Backend engineering | `staff-engineer`, `api-designer` | |
| Mobile, desktop engineering | — | **Gap** (Phase 5) |
| Internationalization | `.claude/rules/frontend.md` | **Gap:** i18n skill (Phase 3) |
| Algorithms | `hmm-competition-engine`, `zero-defect-cp` | |
| Distributed systems, event-driven architecture | `software-architect`, `multiplayer` (real-time) | **Gap:** outbox/saga skill (Phase 7) |
| Networking | — | **Gap** (Phase 8 labs) |
| Docker, Kubernetes, AWS, Terraform, OpenTofu, CI/CD, GitOps | `devops-sre`, `automation-engineer`, `hmm-cost-gate` | |
| DevSecOps, threat modelling, secure coding, security auditing | `security-engineer`, `security-review`, `hmm-threat-model` | |
| Observability, SRE, incidents, disaster recovery | `devops-sre`, `honeycomb:*`, `engineering:incident-response` | |
| Testing, performance benchmarking, chaos | `qa-test-strategy`, `testing`, `performance-engineer` | **Gap:** chaos lab skill (Phase 7) |
| Data engineering | `data-engineer` | |
| ML, DL, GenAI, RAG, agentic AI, MCP, MLOps, LLMOps, AI evals | `claude-api`, `typesafe:typesafe-ai`, `pixeltable:*` | **Gap:** project AI eval skill (Phase 10) |
| Documentation | `technical-writer`, `documentation`, `docs-site` | |
| Code review | `code-reviewer`, `code-review` | |
| Release management | `release-manager`, `release-management`, `git-workflow` | |
| Engineering education | `hmm-coverage`, knowledge-steward agent | **Gap:** learning-journal skill (Phase 3) |

Gaps are tracked as tasks in the registry, scheduled into the phase that first needs them.
