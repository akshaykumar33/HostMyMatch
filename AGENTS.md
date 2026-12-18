# AGENTS.md

Instructions for any AI coding agent working in this repository (Claude Code, Codex, Cursor and others).

The single source of truth is [`CLAUDE.md`](CLAUDE.md) and the constitution it points to,
[`.engineering/constitution/constitution.md`](.engineering/constitution/constitution.md).
This file deliberately does not repeat them, so the two cannot drift apart.

Minimum contract for every agent:

1. Work on a feature branch; never commit to `main`.
2. No cloud resources, paid APIs or external publication without the owner's approval.
3. No secrets in code, logs, prompts or docs.
4. Record what you ran and what actually happened. Do not report unverified results as passing.
5. Leave a handover in `.engineering/handovers/` when you stop.
