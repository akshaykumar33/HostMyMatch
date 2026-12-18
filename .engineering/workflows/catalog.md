# Workflow catalogue

Each workflow names its trigger, the agents involved, the steps and the gate that ends it.
New features use [feature-lifecycle.md](feature-lifecycle.md). Skills named in backticks hold the detailed procedure.

| # | Workflow | Trigger | Agents | Steps (short) | Exit gate |
|---|---|---|---|---|---|
| 1 | **New feature** | Backlog item selected | orchestrator → specialists | See feature-lifecycle.md | Definition of Done |
| 2 | **Bug investigation** | Failing test, report, alert | implementer, qa-engineer | Reproduce with a failing test → bisect or trace → root cause → fix → regression test → note in journal | Failing test now passes; root cause written |
| 3 | **Architecture design** | T4 task or cross-boundary need | architect, security-engineer | Context → RFC → alternatives with cost → review → ADR → owner approval | ADR accepted by owner |
| 4 | **Technical research** | Unknown technology or market question | product-strategist or knowledge-steward | Question → sources (official first) → notes with URLs and dates → findings and limits | Cited document merged |
| 5 | **Security review** | T3+ change, new dependency, release | security-engineer, code-reviewer | Threat model check → diff review → scans → findings by severity → fixes verified | No open high/critical findings |
| 6 | **Database migration** | Schema change | data-engineer, backend-engineer | Plan expand/migrate/contract → write migration + rollback note → test on synthetic data → EXPLAIN evidence | Migration tested up and back |
| 7 | **API development** | New or changed endpoint | architect, backend-engineer | Contract diff → review → implement → contract and authz tests → docs | Contract tests pass |
| 8 | **UI/UX development** | New screen or component | ux-designer, frontend-engineer | Spec with states → build → Storybook → a11y and viewport checks → design review | Screens verified at all widths |
| 9 | **Infrastructure provisioning** | Approved cloud need | platform-engineer, security-engineer | `hmm-cost-gate` → IaC → plan → security review → owner approval → apply (by owner) → verify → ledger | Ledger entry + teardown procedure |
| 10 | **Dependency upgrade** | Bot PR, advisory, EOL | implementer | Read changelog → upgrade on branch → full tests → scan | Green CI, no new advisories |
| 11 | **Performance optimization** | Budget breached | performance owner, sre | Measure baseline → profile → one change at a time → measure again | Measured improvement recorded |
| 12 | **Incident response** | Alert or user report | sre | Declare → mitigate → communicate → resolve → postmortem within 5 days | Postmortem with actions in registry |
| 13 | **Release preparation** | Milestone complete | orchestrator, qa-engineer | Freeze scope → release validation → changelog → owner sign-off → tag (owner asks) | Validation report + owner approval |
| 14 | **Deployment** | Approved release | platform-engineer | Pre-checks → deploy with flag/canary → smoke tests → watch SLOs | Smoke tests pass, SLOs steady |
| 15 | **Rollback** | Failed deploy or SLO burn | platform-engineer, sre | Disable flag or redeploy previous artifact → verify → incident note | Service back within SLO |
| 16 | **Documentation sync** | Any merged change | knowledge-steward | Diff docs vs code → fix drift → check links | `check.mjs` passes |
| 17 | **Repository audit** | Monthly or `.engineering/prompts/audit.md` | all reviewers | Run audit prompt → findings by severity → fix safe local issues → escalate the rest | Audit report + registry updated |
| 18 | **Tech-debt management** | Debt noted in review | orchestrator | Log as `debt` task with cost of delay → schedule each sprint | Debt tasks have owners |
| 19 | **Cost audit** | Monthly, or before any cloud action | platform-engineer | Compare ledger to billing (owner provides) → orphan check → report | Ledger reconciled |
| 20 | **AI feature development** | AI use case approved | ai-engineer, security-engineer | Baseline without AI → eval set → build → eval → injection tests → cost per call → human-approval points | Eval beats baseline within budget |
| 21 | **Engineering lab** | Coverage gap chosen | knowledge-steward + domain agent | Lab spec from template → build → test → benchmark → cleanup → coverage update | Lab README complete with real results |
