# Rewards Engine and Non-Redeemable Points Ledger

**Implementation stage:** first server-backed rewards slice.  
**Scope:** closed-loop loyalty points only. This is not a financial ledger and does not create redeemable value.

## Economy separation

ApkayA must maintain separate records and interfaces for:
- **Non-redeemable points:** loyalty/game progression units used by missions and approved in-platform features. They are not cash, crypto, a token, transferable property, or withdrawable value.
- **Redeemable rewards:** a separate future reward liability and fulfilment workflow. It must not share the points balance or be represented by a points conversion rate.
- **Fiat, e-money and crypto assets:** future wallet/ledger domains requiring distinct asset identifiers, atomic units, provider/custody controls and legal approvals.

No automatic conversion between these economies is permitted.

## Current data model

- `RewardAccount`: one points account per user; stores the current integer points balance.
- `Mission`: server-controlled mission definition, cadence, trigger, active window and reward amount.
- `MissionProgress`: user progress keyed by user, mission and period; prevents duplicate daily progress.
- `RewardLedgerEntry`: append-only record of each points award with amount, post-award balance and unique idempotency key.

Amounts use PostgreSQL `BIGINT` and Prisma `BigInt`. API responses serialize amounts as decimal strings; clients must not use floating-point arithmetic for points or future monetary values.

## Current API behavior

All routes require an authenticated user access token.

| Method | Route | Behavior |
|---|---|---|
| GET | `/api/v1/rewards/me` | Own points balance, active missions for the current UTC period and recent reward history |
| POST | `/api/v1/rewards/check-in` | Completes the seeded daily check-in once per UTC day |
| POST | `/api/v1/rewards/missions/:missionId/claim` | Atomically claims a completed mission and credits the points account |

The starter daily check-in awards 10 points. The check-in action only creates completed mission progress. The user then explicitly claims the reward.

## Integrity and abuse controls in this slice

- User identity comes from the verified JWT, never from a request body or path-supplied user ID.
- Reward amount and mission trigger are loaded from server-side mission configuration.
- Check-in period is computed on the server using UTC.
- A unique user/mission/period key prevents duplicate daily progress.
- The earned reward amount is snapshotted on completion; later mission edits cannot change an already-earned amount.
- Completed, unclaimed progress remains visible and claimable if an administrator pauses or ends the mission; the oldest pending progress is claimed first.
- A partial unique index permits only one active daily check-in mission at a time.
- Claiming conditionally marks one progress record as claimed before updating the account.
- Account increment and ledger insertion occur in the same database transaction.
- A deterministic idempotency key prevents a second ledger award for the same progress record.
- Database constraints prevent negative points balances, non-positive mission reward amounts and invalid target counts.
- Points and ledger values are returned as decimal strings.

## Campaign budgets and independent approval

Every new reward campaign must define a finite points budget before it can be reviewed. Campaigns are created paused and enter `PENDING_APPROVAL`; they cannot award progress while paused.

- A campaign records its configured `budgetPoints`, accumulated `issuedPoints`, and remaining allocation.
- A campaign creator or last editor cannot approve or reject that campaign.
- Approval and rejection are restricted to a different `SUPER_ADMIN`, with a reason recorded in the append-only audit log.
- Approval does not automatically activate a campaign. An administrator may activate it only after independent approval and while enough budget remains for at least one full reward.
- Changes to reward amount, budget, title, description, trigger, cadence, target or campaign dates pause the campaign and reset approval. A different `SUPER_ADMIN` must review the changed configuration again.
- Budget is reserved when a user completes an eligible mission, in the same transaction as creation of the completed progress row. This protects earned rewards from later users consuming the remaining allocation.
- Claiming atomically moves the reserved amount into issued points in the same transaction as the points-account increment and immutable reward-ledger insert.
- PostgreSQL conditionally increments `reservedPoints` only when an active, approved campaign has enough unallocated budget. At claim time, the reservation is moved to `issuedPoints`; concurrent completions cannot over-commit the cap, and failed reservations roll back progress creation.
- Existing missions are paused by the migration and require an operator to set a finite budget, then a different `SUPER_ADMIN` to approve them. Existing mission progress is retained. Historical issued points are reconstructed from the reward ledger before the budget controls are enabled.

Admin endpoints:
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/v1/admin/missions` | Create a paused campaign with a required points budget |
| PATCH | `/api/v1/admin/missions/:missionId` | Change campaign configuration or pause/activate/end it |
| POST | `/api/v1/admin/missions/:missionId/approve` | Independently approve a pending campaign (different SUPER_ADMIN) |
| POST | `/api/v1/admin/missions/:missionId/reject` | Reject a pending campaign (different SUPER_ADMIN) |
| GET | `/api/v1/admin/missions` | View budgets, issuance, remaining allocation and approval state |


- Admin mission list/create/update and campaign approval/rejection endpoints are protected by database-backed `ADMIN` or `SUPER_ADMIN` roles; approval and rejection additionally require `SUPER_ADMIN`.
- The web Admin tab is visible only to those roles and supports finite-budget campaign creation, budget updates, independent approval/rejection, activation/pause/end, budget monitoring and recent audit-history viewing.
- Mission creation, configuration changes, status changes and approval decisions require an operator reason and write before/after snapshots to an append-only admin audit table.
- Admin audit records are queryable through a role-protected cursor-paginated endpoint.
- No default administrator or public role-elevation endpoint exists. First-admin provisioning must be an explicit, trusted out-of-band operation.
- Missions are paused or ended rather than deleted; audit and reward history must remain traceable.

## Not yet implemented

- Campaign version history and rollback. Configuration changes currently invalidate approval and require a fresh independent review; immutable historical versions and rollback are not yet implemented.
- Verified event ingestion for ads, referrals, profile completion or paper trades.
- Daily/weekly caps across campaign budgets and per-user cohorts.
- Fraud scoring, device/account graph analysis, referral abuse controls and manual review queues.
- Expiry, reversals, dispute workflows and audited operator adjustments.
- Redeemable reward inventory, fulfilment, tax, jurisdiction, provider and liability workflows.
- Full automated unit, integration, concurrency and authorization test coverage.

Do not enable a trigger merely by exposing a frontend button. Each trigger must have a trusted server-side evidence source and replay protection. Ad callbacks and referral events require provider signature verification and deduplication. Paper-trading rewards, if later approved, must use server-recorded simulator events and remain separate from simulated P&L.

## Release gate

This code is a development foundation. It has not yet passed dependency installation, Prisma migration validation, TypeScript compilation, database integration tests, concurrency tests or browser smoke tests. It must not be represented as production-ready or as proof that users can redeem or withdraw points.
