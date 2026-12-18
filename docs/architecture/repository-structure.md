# Repository structure

The target layout from starter §29, annotated with **when** each part is created. A directory appears only when the
phase that needs it starts; nothing below "Today" exists yet. Assumes ADR-0001 and ADR-0002 are accepted.

```text
HostMyMatch/
├── CLAUDE.md, AGENTS.md, README.md, CONTRIBUTING.md, SECURITY.md   Today
├── .claude/          agents, skills, rules, hooks, settings          Today
├── .engineering/     constitution, tasks, coverage, handovers         Today
├── docs/             research, product, architecture, adr, cost, aws  Today
├── scripts/engineering/   registry checker and tests                  Today
│
├── apps/
│   ├── web/          Next.js: public pages + organizer console        Phase 3–4
│   ├── scoreboard/   TV/large-screen mode (may stay a route in web)  Phase 5
│   ├── mobile/       React Native / Expo, only if PWA is not enough  Phase 5
│   └── desktop/      Tauri, only with a justified offline use case    Phase 5+
├── services/
│   ├── core-api/     NestJS modular monolith (all bounded contexts)  Phase 3–4
│   └── intelligence/ Python optimizer / ML, when a feature needs it   Phase 9–10
├── packages/
│   ├── competition-engine/  pure TypeScript formats and rules         Phase 4 (first code)
│   ├── contracts/    OpenAPI + Zod, generated clients                  Phase 3
│   ├── authorization/  can(actor, action, resource)                   Phase 3
│   ├── design-system/, ui/   tokens and components                     Phase 3
│   ├── i18n/, telemetry/, configuration/, testing/                     Phase 3
├── contracts/        openapi/, asyncapi/, events/                      Phase 3
├── data/             migrations/, seeds/, synthetic-datasets/          Phase 3
├── infrastructure/
│   ├── local/        Docker Compose profiles lite/standard/advanced    Phase 3
│   └── terraform/    plans only until the cost gate approves           Phase 8
├── .github/          CI workflows, CODEOWNERS, templates               Phase 3 (needs a GitHub remote)
└── labs/             one folder per lab, each with a README from the template   From Phase 3 onward
```

## Dependency direction

```mermaid
flowchart TD
  web[apps/web] --> contracts[packages/contracts]
  web --> ui[packages/ui] --> ds[packages/design-system]
  api[services/core-api] --> contracts
  api --> engine[packages/competition-engine]
  api --> authz[packages/authorization]
  engine -. no dependencies .-> engine
```

Rules: `packages/competition-engine` depends on nothing in the repo; apps never import from `services/`;
labs may import from packages but nothing imports from labs.
