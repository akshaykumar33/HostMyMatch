# Zero-cost and FinOps policy

- **Status:** in force · **Adopted:** 2026-12-18 · **Owner:** project owner
- **Default cloud spending authorization: ₹0 / $0.** This policy outranks convenience.

## 1. Environments

| # | Environment | Where | Exists today | Who can create it | Spend |
|---|---|---|---|---|---|
| 1 | Local development | Owner's machine, Docker Compose `lite`/`standard` | Planned (Phase 3) | Any agent | None |
| 2 | Local engineering lab | Owner's machine, one lab profile at a time | Planned | Any agent | None |
| 3 | Temporary AWS sandbox | Dedicated AWS account or region, tagged `expires-on` | **No** | Owner only, after the cost gate | Approved per exercise |
| 4 | Minimal public production | Cheapest viable host (decided by ADR) | **No** | Owner only | Approved monthly ceiling |

Environments 3 and 4 do not exist until the owner approves a written estimate through
[`hmm-cost-gate`](../../.claude/skills/hmm-cost-gate/SKILL.md).

## 2. Approval flow for anything that could cost money

1. Verify the account and region (the owner runs `! aws sts get-caller-identity`; agents never read credentials).
2. Write a cost estimate: fixed, usage-based, data transfer and hidden charges, citing the official pricing page and access date.
3. Check free-tier or credit eligibility, and label it **unverified** until the owner confirms it in the Billing console.
4. Produce the infrastructure plan (`terraform plan` / `cdk synth`), never `apply`.
5. Security review of IAM, network exposure and data.
6. Write the teardown procedure and the orphan check.
7. The owner approves, then **the owner** runs the apply.
8. Record it in the [ledger](ledger.md): estimate first, actual cost after the billing period.

## 3. Never left running

EKS control planes · NAT gateways · MSK / managed Kafka · Multi-AZ or large RDS/Aurora · OpenSearch domains ·
GPU instances · idle ALB/NLB · multi-region replicas · high-volume CloudWatch Logs ingestion ·
unattached Elastic IPs and public IPv4 addresses · forgotten EBS volumes and snapshots.

## 4. Safeguards required for every cloud resource

- Tags: `project=hostmymatch`, `env`, `owner`, `expires-on` (sandbox), `cost-center=learning`.
- An AWS Budgets **alert** at a low threshold. Budgets notify; **they do not stop spending**.
- Least-privilege IAM; CI uses OIDC short-lived roles, never long-lived keys.
- Teardown tested in the same session the resources were created.

## 5. Guardrails already active

- `.claude/hooks/guard-bash.mjs` blocks `terraform|tofu apply/destroy/import`, `cdk deploy`, `sam deploy`,
  `pulumi up` and AWS CLI verbs that create, start, modify or delete resources. Tested by
  `scripts/engineering/guard.test.mjs`.
- `.claude/settings.json` denies the same commands and requires confirmation for any `aws` call.
- These are seatbelts against accidents, **not** a security boundary. The owner can run anything with `!`.

## 6. Local-first equivalents

See [`docs/aws/service-matrix.md`](../aws/service-matrix.md) for each AWS service's local stand-in,
and the limits of that emulation. Local emulation never fully reproduces AWS behaviour (IAM evaluation,
service quotas, latency and failure modes differ).

## 7. Free services in use and their limits

| Service | Use | Limit to watch |
|---|---|---|
| GitHub (repo, Actions, Issues) | Source, CI, tracking | Actions minutes on private repos are metered beyond the plan's monthly quota; public repos are free on standard runners (verify against GitHub's current billing docs before relying on it) |
| Local Docker | All services | Disk (34 GB free) and RAM (15 GB) |

Every free-service limit above is **unverified** until checked against the provider's current documentation
at the time it starts to matter.
