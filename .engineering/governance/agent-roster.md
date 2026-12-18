# Agent roster

The starter mandate lists about 90 roles. Ninety agents would overlap and argue, so they are
consolidated into 14 agents with clear file ownership. Definitions are in `.claude/agents/`.

| Agent | Roles it covers (from starter §6) | Owns |
|---|---|---|
| `orchestrator` | CTO, Staff Engineer, Principal Engineer, Engineering Orchestrator, TPM | tasks, progress, handovers, workflows |
| `architect` | Chief/Enterprise/Solution/Software Architect, ARB, HLD, LLD, DDD, Distributed Systems, Integration, API Architect | docs/architecture, hld, lld, adr, rfc, contracts |
| `product-strategist` | Product Manager, Product Researcher, Business Analyst, Competitor Researcher, Business Model Strategist, Growth, Domain Expert | docs/product, docs/research |
| `ux-designer` | UX Researcher, UI Designer, Design System Architect, Interaction, Responsive, Accessibility Engineer, Design Quality Reviewer | docs/design, packages/design-system |
| `frontend-engineer` | Frontend, Mobile, Desktop Engineer | apps/*, packages/ui, api-client, i18n |
| `backend-engineer` | Backend, Full Stack, Real-Time, Algorithm, Performance, SDK Engineer | services/*, authorization, validation |
| `data-engineer` | Database Architect, DBA, Data Modelling, Data, Analytics, Streaming, BI, Data Governance | data/, docs/databases, db and data labs |
| `platform-engineer` | AWS Solutions Architect, Cloud, Network, Linux, Container, Kubernetes, IaC, CI/CD, GitOps, Platform, FinOps | infrastructure, .github, platform, docs/aws, docs/cost |
| `security-engineer` | AppSec, Cloud Security, DevSecOps, IAM, Threat Modelling, Security Testing, Privacy, Compliance, Supply Chain | docs/security, security/ |
| `sre` | SRE, Observability, Incident Response, Disaster Recovery, Capacity Planning, Chaos | observability, telemetry, operations, runbooks |
| `qa-engineer` | QA Architect, Test Automation, Contract, Performance Testing, Accessibility Testing, Release Validation | tests/, packages/testing |
| `code-reviewer` | Independent Code Reviewer (read-only) | none |
| `ai-engineer` | ML, DL, GenAI, CV, NLP, Agentic AI, MCP, MLOps, LLMOps, AI Security, AI Evaluation | intelligence/, AI labs |
| `knowledge-steward` | Technical Documentation, Engineering Mentor, Technology Researcher, Benchmarking, Coverage Auditor | docs/learning, coverage |

## Rules of engagement

- One owner per path. An agent that needs a change in another owner's path asks through the orchestrator.
- Concurrent code changes run with `isolation: worktree` so agents never edit the same checkout.
- Security-critical and architecture-critical changes always get an independent review by an agent
  other than the author.
- The owner can address any agent directly; the orchestrator is the default entry point.
