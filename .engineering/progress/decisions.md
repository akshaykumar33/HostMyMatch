# Open decisions for the owner

Each decision blocks something specific. Recommendations are the agents' view; the owner decides.

| # | Decision | Options | Recommendation | Blocks |
|---|---|---|---|---|
| D1 | Accept the foundation ADRs 0001–0007 | Accept · revise · reject each | **Decided 2026-12-25: all 7 accepted** by the owner | — |
| D2 | Launch market | India first · global English first | **India first** (INR, UPI, Hindi later), English UI at MVP: biggest gap in the matrix and the owner's home market | Payments, i18n priorities, hosting region |
| D3 | First segment for the beta | College fests · community esports · corporate sports days · club leagues | **College fests**: they need multi-competition events (differentiator #2) and have willing volunteer organizers | MVP polish order, outreach |
| D4 | Validate before building | 5–10 organizer interviews first · build first | **Interview first, in parallel with Phase 2** (task P1-009). The PRD's problem evidence is currently an assumption | Confidence in MVP scope |
| D5 | Pricing model | Freemium subscription · per-event flat fee · % of registrations · enterprise only | Defer until the beta; design the data model to support all; lean towards generous free tier + flat per-event fee for paid features | Phase 6 |
| D6 | MVP hosting and monthly budget | Cheapest VM/container host · AWS (ECS/EC2 with credits) · PaaS free tiers | Decide at Phase 4 end with a cost-gate estimate; nothing needed before then | Phase 4b beta |
| D7 | Repository visibility and GitHub remote | Private · public | **Decided 2026-12-18: public** repo `akshaykumar33/HostMyMatch` | — |
| D8 | AWS credentials on this machine | Keep static keys · rotate · move to IAM Identity Center | **Move to IAM Identity Center (`aws sso login`)** or at least rotate (task P0-010) | Any AWS work (Phase 8) |
| D9 | Product name and brand direction | Keep "HostMyMatch" · explore | Keep; check domain and trademark availability before public launch (owner task) | Brand work in Phase 2 |

## Decided

| # | Decision | Answer | Date |
|---|---|---|---|
| D10 | Product scope | **Everything:** tournaments for organizers, casual match hosting (find players or an opponent, fill spots, split cost), and venue slot booking, sharing one set of players, teams and venues. Sequenced: R2 accounts, R3 registration, R4 live match day, R5 casual matches, R6 venues | 2026-12-26 |
