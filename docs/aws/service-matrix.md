# AWS service coverage matrix

- **Status:** designed, nothing provisioned · **Last reviewed:** 2026-12-18 · **Owner agent:** platform-engineer
- Primary region if ever approved: `ap-south-1` (Mumbai), the CLI default on the owner's machine.

## Free tier: what we know and what we don't

Per the AWS Free Tier page (https://aws.amazon.com/free/, accessed 2026-12-18): **new** customers get $100 in credits
immediately and can earn up to $100 more, up to $200 over 6 months. On the *Free plan*, the account closes after 6 months or
when credits run out, and no charges are incurred unless it is upgraded to a *Paid plan*. AWS says 30+ services are always
free within monthly limits.

**Unverified for this project:** which plan the owner's existing account is on, whether any credits remain, and the
exact always-free limits per service. The owner must check the Billing console before any cost estimate relies on them.
Every "Free?" cell below therefore means *may be covered*, never *is free*.

## Matrix

Legend for **Plan:** `P` product candidate · `S` temporary sandbox exercise only · `L` local lab only (no AWS) · `—` not planned.

| Area | Service | Purpose in HostMyMatch | Local equivalent | Free? (verify) | Main charges to watch | Plan |
|---|---|---|---|---|---|---|
| Compute | Lambda | Webhook receivers, scheduled jobs | Node process / SAM local | Always-free monthly allowance exists | Requests, GB-seconds, logs | P |
| Compute | ECS on Fargate | Core API container | Docker Compose | Credits only | vCPU and memory hours, public IPv4 | P |
| Compute | EC2 | Cheapest single-box MVP option | Docker host | Credits / limited free usage | Instance hours, EBS, public IPv4 | P |
| Compute | EKS | Kubernetes exercise | Kind / k3d | No | **Control plane hourly**, nodes | S |
| Compute | Auto Scaling | Scale ECS/EC2 | Compose `--scale` | Free itself | Underlying instances | S |
| Network | VPC, subnets, route tables, SG, NACL | Network isolation | Docker networks | Free | — | P |
| Network | NAT Gateway | Private-subnet egress | n/a | **No** | **Hourly + per GB**; use VPC endpoints or public subnets instead | — |
| Network | VPC endpoints / PrivateLink | Private access to S3, ECR | n/a | Gateway endpoints (S3, DynamoDB) free; interface endpoints hourly | Interface endpoint hours | S |
| Network | Transit Gateway | Multi-VPC exercise | n/a | No | Attachment hours, data | S |
| Network | ALB / NLB | HTTPS entry, WebSockets | Caddy / Traefik | Credits only | **Hourly + LCU** | S |
| Network | Route 53 | DNS | `/etc/hosts`, CoreDNS | No | Hosted zone monthly, queries | P |
| Network | CloudFront | CDN for web and assets | none | Always-free allowance exists | Data transfer, requests | P |
| Network | API Gateway | Public API, WebSocket API | Kong / Express | Limited free usage | Requests, connection minutes | S |
| Storage | S3 | Uploads, exports, backups | MinIO | Limited free usage | Storage, requests, egress | P |
| Storage | EBS / EFS | Volumes | Docker volumes | Limited | GB-month | S |
| Database | RDS PostgreSQL | Transactional store | PostgreSQL container | Limited free usage on small instance classes | Instance hours, storage, backups, Multi-AZ | P |
| Database | Aurora (incl. Serverless v2) | Scale option | PostgreSQL | Listed on the free page; limits unverified | ACU hours, I/O, storage | S |
| Database | DynamoDB | Key-value lab, idempotency keys | DynamoDB Local | Always-free allowance exists | RCU/WCU or on-demand requests | L/S |
| Database | ElastiCache (Valkey) | Cache, pub/sub | Valkey container | Limited | Node hours | S |
| Database | Neptune | Graph lab | Neo4j / Apache AGE | No | Instance hours | L |
| Database | OpenSearch Service | Search | OpenSearch container | Limited | **Instance hours, storage** | L |
| Database | Redshift | Warehouse lab | DuckDB / ClickHouse | Trial only | Node or RPU hours | L |
| Messaging | SQS / SNS | Queues, fan-out | Valkey streams / ElasticMQ | Always-free allowance exists | Requests | P |
| Messaging | EventBridge | Domain events bus | In-process bus + outbox | Limited | Events | S |
| Messaging | Step Functions | Payment and payout sagas | Temporal (local) | Limited | State transitions | S |
| Messaging | Kinesis / MSK | Streaming lab | Redpanda | No | **Shard / broker hours** | L |
| Identity | IAM, STS | Access control | n/a | Free | — | P |
| Identity | Cognito | User sign-in (one IdP option) | Keycloak | Free tier by MAU (verify) | MAUs beyond allowance, advanced security | P (ADR) |
| Identity | IAM Identity Center | Human access to AWS | n/a | Free | — | P |
| Identity | Verified Permissions | Cedar-based authorization option | Cedar library | Limited | Authorization requests | S |
| Security | KMS | Encryption keys | n/a | No (per key) | Key-month, requests | P |
| Security | Secrets Manager / SSM Parameter Store | Secrets | `.env` (local only) | Parameter Store standard tier free; Secrets Manager per secret | Secret-month, API calls | P |
| Security | WAF / Shield Standard | Edge protection | none | Shield Standard included | WAF web ACL, rules, requests | S |
| Security | GuardDuty, Security Hub, Inspector | Threat detection, posture | Trivy, Falco | Trials | Analysed events/resources | S |
| Security | ACM | TLS certificates | mkcert | Public certs free | — | P |
| Governance | Organizations, Control Tower, SCPs | Account separation | n/a | Free (Control Tower deploys paid resources) | Config rules, CloudTrail trails | S |
| Governance | CloudTrail | Audit of API calls | n/a | Event history free; trails to S3 cost storage | S3, data events | P |
| Governance | Config | Resource compliance | Checkov | No | Configuration items, rules | S |
| Observability | CloudWatch | Logs, metrics, alarms | Prometheus, Loki, Grafana | Always-free allowance exists | **Log ingestion**, custom metrics | P |
| Observability | X-Ray | Tracing | Tempo / Jaeger | Limited | Traces | S |
| Data | Glue, Athena, Lake Formation, EMR | Lakehouse lab | DuckDB + Iceberg locally | Athena per TB scanned | Scans, crawler/DPU hours | L/S |
| AI | Bedrock | Hosted LLMs | Ollama / llama.cpp | No | Tokens | S (approval) |
| AI | SageMaker AI | Training and serving | Local PyTorch / MLflow | Trial | Instance hours | L |
| AI | Transcribe, Polly, Rekognition | Commentary, accessibility, highlights | Whisper, Piper, OpenCV | Limited trials | Minutes, characters, images | L |
| FinOps | Budgets, Cost Explorer, cost allocation tags | Spend alerts and analysis | Ledger | Budgets: some free; Cost Explorer API per request | API calls | P |

## Per-service runbooks

Deployment, verification and teardown procedures are written **when a service is approved for a sandbox exercise**,
in `docs/aws/runbooks/<service>.md`, using the cost gate. Writing them for 45 services now would be untested text.
