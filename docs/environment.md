# Development environment (inspected 2026-12-18)

Recorded during Phase 0 workspace inspection (task P0-001). Re-run the inventory when tools change.

## Machine

| Item | Value |
|---|---|
| OS | Windows 11 Home 10.0.26300, shells: PowerShell 5.1 and Git Bash |
| CPU | 12 logical processors |
| RAM | 15.2 GB |
| Free disk on D: | 33.8 GB |
| WSL 2 | Ubuntu and docker-desktop distributions installed (stopped at inspection time) |

## Installed tools

| Tool | Version | Notes |
|---|---|---|
| Git | 2.52.0 | Global identity configured |
| GitHub CLI | 2.89.0 | Authenticated as `akshaykumar33` |
| Node.js | 24.14.0 | npm 11.9.0, pnpm 10.33.0 |
| Python | 3.14.3 (`py` launcher) | `python` is not on PATH; pip 25.3; `uv` missing |
| Rust | rustc / cargo 1.97.1 | |
| Docker | 29.9.2 | Daemon was **not running** at inspection |
| Terraform | 1.15.8 | |
| AWS CLI | 2.36.17 | Default region `ap-south-1` |
| Claude Code | 2.1.280 | CodeGraph 1.6.0 available (1.6.7 released); repo not indexed |

**Missing:** Go, Java/JDK, .NET, Podman, kubectl, Kind, k3d, OpenTofu, AWS SAM CLI, a task runner
(make/just/task), uv, Bun. Each gets installed when the phase that needs it starts, not before.

## Resource profiles this machine supports

With 15 GB RAM and Docker Desktop's own overhead (about 2–3 GB), plan for roughly 8–10 GB for containers:

| Profile | Fits? | Contents |
|---|---|---|
| `lite` | Yes, comfortably | PostgreSQL, Valkey, Mailpit, the app |
| `standard` | Yes | lite + Keycloak, MinIO, OpenTelemetry Collector, Prometheus, Grafana |
| `advanced` | Only one heavy add-on at a time | standard + Redpanda **or** OpenSearch **or** a local LLM |

Kubernetes (Kind/k3d) and a local LLM together will not fit alongside the app; run them as separate lab sessions.

## Risks found during inspection

1. **Long-lived AWS access keys** are configured in the shared credentials file (only the masked key id was
   displayed; values were not read). Recommendation: switch to IAM Identity Center (`aws sso login`) or at least
   rotate and scope the key. Tracked as task P0-010 (owner action).
2. The repository was not under version control before this session.
3. Docker daemon not running: local services need Docker Desktop started first.
