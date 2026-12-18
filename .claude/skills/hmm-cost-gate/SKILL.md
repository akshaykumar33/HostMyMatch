---
name: hmm-cost-gate
description: Zero-cost gate for any action that could create cloud resources or charges (AWS, paid APIs, SaaS tiers). Produces a cited cost estimate, free-tier check, teardown plan and ledger entry, and stops for owner approval. Use before any terraform apply, cdk/sam deploy, AWS create/run call or paid API integration.
---

# Cost gate procedure

Policy: `docs/cost/zero-cost-policy.md` and constitution §3. Default authorization is **zero**.

## Steps

1. **Account and region.** Ask the owner which account and region (default `ap-south-1`). Do not read credentials.
   The owner can confirm with `! aws sts get-caller-identity`.
2. **Bill of materials.** List every resource the plan creates (`terraform plan` output or CDK synth).
3. **Price each line** from the official AWS pricing page for that region. Record URL and access date.
   Separate: fixed hourly/monthly, usage-based, data transfer, and hidden items (NAT gateway hours, public IPv4
   addresses, CloudWatch logs ingestion, KMS keys, cross-AZ traffic).
4. **Free-tier check.** State which items the account's free tier or credits might cover, and say that
   eligibility is **unverified** until the owner confirms in the Billing console.
5. **Worst case.** Estimate the month if the resources are forgotten and left running.
6. **Teardown.** Exact commands and the order, plus an orphan check (`aws resourcegroupstaggingapi get-resources
   --tag-filters Key=project,Values=hostmymatch` run by the owner).
7. **Safeguards.** Tags (`project`, `env`, `owner`, `expires-on`), an AWS Budget **alert** (not a cap),
   least-privilege role.
8. **Ledger.** Add a `proposed` row to `docs/cost/ledger.md`.
9. **Stop and ask** the owner to approve, with the estimate and worst case shown. Only the owner runs `apply`.

## Quality gate

No apply/deploy without a ledger row marked `approved` by the owner.

## Expected output

An estimate section in the task or RFC, a ledger row, and a clear approval question.
