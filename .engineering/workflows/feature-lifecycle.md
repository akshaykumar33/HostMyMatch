# Feature lifecycle

Discovery → Requirements → Architecture → Threat model → Design → Contracts → Implementation →
Testing → Independent review → Documentation → Deployment readiness → Operations.

Gates scale with risk. The orchestrator assigns a **risk tier** when it creates the task, and the tier
decides which stages are mandatory. Skipping a mandatory stage requires the owner's approval, recorded in the task.

## Risk tiers

| Tier | Typical change | Mandatory stages |
|---|---|---|
| **T0 trivial** | Typo, copy, comment, dependency patch with clean changelog | Implementation → tests still pass → commit |
| **T1 low** | Isolated UI component, internal refactor, new read-only endpoint inside one module | Requirements (acceptance criteria) → Implementation → Testing → Review |
| **T2 medium** | New user-facing feature in one bounded context, new table, new event | All T1 + Design (UI states) + Contracts + Documentation + coverage update |
| **T3 high** | Auth, authorization, payments, tenancy, webhooks, uploads, AI tools, cross-module workflow, migration on large tables | **Every stage**, including threat model, written plan, security-engineer review and rollback plan |
| **T4 architectural** | New service, new data store, new runtime, cloud deployment, anything with spend | Every stage + RFC → ADR → owner approval **before** implementation |

## Stage checklist

| Stage | Output | Owner agent |
|---|---|---|
| Discovery | Problem statement, evidence, success metric | product-strategist |
| Requirements | User stories with Given/When/Then criteria, business rules | product-strategist |
| Architecture | Boundary placement, ADR if T4 | architect |
| Threat model | `docs/security/threat-models/<feature>.md` from the template | security-engineer |
| Design | Wireflow, UI states, a11y notes | ux-designer |
| Contracts | OpenAPI / AsyncAPI / event schema diff, reviewed | architect + implementer |
| Implementation | Code on a feature branch, small commits | frontend / backend / data / platform |
| Testing | Unit, integration, e2e, property tests as the tier needs; real output recorded | qa-engineer + implementer |
| Independent review | Review report in task evidence | code-reviewer (+ security-engineer for T3+) |
| Documentation | LLD notes, API docs, learning journal entry | implementer + knowledge-steward |
| Deployment readiness | Migration and rollback plan, feature flag, observability, runbook | platform-engineer + sre |
| Operations | SLO, alert, dashboard if the feature has a user-facing journey | sre |

## Plan before code

T2 and above: write the plan into the task's `notes` (or an RFC for T4) **before** editing code:
files to touch, data changes, test list, rollback.

## Done

The Definition of Done in the constitution §9. A task becomes `done` in the registry only with evidence.
