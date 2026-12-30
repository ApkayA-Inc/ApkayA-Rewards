# Implementation Status

## Current repository state — 29 December 2026

**Default branch:** `main`  
**Latest merged feature:** Creator Studio and Admin moderation workspace (PR #24).  
**Current CI milestone:** `chore/ci-reproducible-builds` (proposed in PR #25).  
**Latest known PR #24 merge commit:** `766ddb0b4a4cb79ae0344f755b644e664496f221`.

### Confirmed merged pull requests

- PR #20 — campaign approval version checks.
- PR #21 — reward expiry, reversals and fraud review backend.
- PR #22 — reward-risk Admin workspace and creator-promotion policy.
- PR #23 — creator campaign intake and admin moderation API.
- PR #24 — Creator Studio and Admin moderation UI.

### Verification facts and current blockers

- PR #23 and PR #24 are merged, but their code was not locally built or tested during implementation.
- No successful API/web build or PostgreSQL migration verification is being claimed for those merges.
- Before this CI milestone, the repository had no root npm workspace lockfile and the web package declared floating `latest` dependencies.
- The CI proposal pins direct web dependencies, pins Node/npm, generates a root workspace lockfile on the dedicated CI branch, and then uses `npm ci` for locked installs.
- The proposed workflow validates Prisma, applies all migrations to a clean PostgreSQL 16 service, builds the web and API packages, and runs the API Node test suite.
- The CI workflow has not yet run. Its first push to `chore/ci-reproducible-builds` must be allowed to create and push `package-lock.json`; the repository's Actions settings must permit the workflow's `GITHUB_TOKEN` to write repository contents.

**Verification conclusion:** merged feature code remains unverified until the new CI workflow completes successfully. A green build/migration/unit-test workflow is necessary but does not replace browser testing, security review, real concurrency testing or production-readiness approval.

### Creator promotion capability boundary

The merged creator promotion work is campaign intake and human moderation only. It does not provide public discovery, campaign delivery/placement serving, billing, payouts, impression accounting, YouTube OAuth/API/Analytics, playback tracking or reward triggers. Approval is not publication. No paid/rewarded YouTube views, subscribers, watch time, likes, comments, shares or engagement exchanges may be implemented.

### Next implementation priorities

1. Complete the reproducible dependency lock and verify the new CI workflow.
2. Fix any build, Prisma migration or API test failures surfaced by CI.
3. Add PostgreSQL-backed integration and concurrency tests, plus browser smoke tests for Creator Studio and Admin moderation.
4. Keep public sponsored placement delivery as a separate gated milestone after policy/legal, moderation operations, privacy, budget-ledger, disclosure, provider and security sign-offs.

---


**Current milestone:** Reward expiry, reversals and fraud review  
**Branch:** `feat/reward-expiry-reversals-fraud-review` (stacked on the campaign-approval correction in PR #20)  
**Repository state:** PR #19 campaign budgets and independent approval governance is merged into `main`. PR #20 is open with two governance corrections. This branch contains the next reward-risk milestone and is not merged or build-verified. GitHub Actions currently reports no workflow runs for this repository.

## Merged foundations

- Product decision documentation is merged into `main`.
- NestJS API, PostgreSQL/Prisma foundation and development authentication are merged into `main`.
- React sign-in, registration, email verification and password recovery are connected to the API.
- Browser sessions use HttpOnly refresh cookies and in-memory access tokens; per-device revocation is available in Settings.

## Rewards engine delivered

- PostgreSQL/Prisma models for missions, mission progress, points accounts and reward ledger entries.
- Database migration with a seeded daily check-in mission awarding 10 points.
- Authenticated endpoints for reward overview, daily check-in and mission claim.
- UTC period calculation and unique user/mission/period progress constraint.
- Server-controlled reward amounts; clients cannot submit a points amount.
- Conditional claim state transition, account increment and immutable ledger insert in one transaction.
- Deterministic idempotency key per mission-progress claim.
- Integer `BIGINT` points balances and decimal-string API serialization.
- React Rewards screen connected to the authenticated API, including balance, check-in, claim and recent history.
- UI copy clearly labels points as non-redeemable and separate from cash, crypto and withdrawable assets.
- API and product documentation updated.

## Current rewards endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/rewards/me` | Own points balance, active missions and recent points history |
| POST | `/api/v1/rewards/check-in` | Complete daily check-in once per UTC day |
| POST | `/api/v1/rewards/missions/:missionId/claim` | Claim completed mission once |

## Known limitations and next work

- Only the daily check-in trigger is active. Other trigger types are reserved and must not be enabled without trusted event ingestion.
- Role-protected admin mission list/create/update endpoints and cursor-paginated audit reads; mission changes require a reason and produce before/after audit snapshots.
- Role-gated React Admin tab for daily check-in mission creation, status changes and recent audit history.
- Campaign budgets, independent SUPER_ADMIN approval/rejection, atomic budget reservations and Admin UI controls are merged in PR #19. Immutable campaign version history and rollback are not implemented.
- The current development branch adds operator-managed fraud cases, maker-checker manual reversal requests and an opt-in campaign reward-expiry processor. Automated fraud scoring, device/account graph analysis, customer appeals and an expiry scheduler remain future work.
- Expiry is configured as an optional absolute timestamp on a campaign; no default validity duration or expiry is applied to existing rewards. Expiry processing is a manual SUPER_ADMIN action until policy and operational scheduling are approved.
- Points redemption/spending is not implemented. Future spending must introduce explicit award-lot consumption/allocation before partially spent expiring credits can be handled safely.
- Redeemable rewards are a separate future subsystem; points cannot be converted or withdrawn.
- Dashboard wallet, mining, collection and game metrics still contain illustrative prototype content.
- Email verification, password recovery and server-managed browser sessions have implementation foundations; MFA, privileged step-up controls, suspicious-login monitoring and production security review remain outstanding.

## Reward campaign governance merged in PR #19

- Requires every newly created campaign to declare a finite BIGINT points budget and starts it paused in `PENDING_APPROVAL`.
- Adds budget, issued-points and remaining-points visibility to the Admin mission catalogue.
- Requires approval or rejection by a different `SUPER_ADMIN` from the campaign creator or last editor.
- Records approval/rejection decisions and campaign configuration/status changes in the append-only administrator audit log with operator reasons and before/after snapshots.
- Requires fresh independent approval after a change to campaign configuration, reward amount, budget or schedule.
- Allows activation only after approval and only while the remaining budget covers at least one full reward.
- Reserves points at mission completion with a conditional PostgreSQL update in the same transaction as progress creation, protecting already-earned rewards from later campaign activity.
- Converts reserved points into issued points atomically with the account credit and immutable ledger insert at claim time; campaigns automatically pause when remaining unallocated budget cannot cover another full reward.
- Adds an Admin UI for campaign budget entry, budget updates, approval/rejection and lifecycle controls.
- Pauses existing missions during migration, retains their progress, and reconstructs historical issuance from the reward ledger. An operator must configure a finite budget and obtain independent approval before these missions can resume.

The migration intentionally pauses the seeded daily check-in mission until a finite budget is assigned and a different SUPER_ADMIN approves it. This prevents a pre-existing unbounded campaign from continuing to issue points after governance is introduced.

## Rewards-ledger automated safety coverage

The rewards implementation includes service-level tests for:
- BIGINT points serialization without JavaScript precision loss.
- Empty reward-overview behavior.
- Server-controlled reward snapshots on daily check-in.
- Duplicate UTC-day check-in idempotency.
- Missing active check-in mission handling.
- Atomic claim behavior, ledger amount/balance consistency, idempotency keys and conditional campaign-budget reservation.
- Fail-closed behavior when a campaign budget cannot cover a new completion or an earned reward has no reservation.
- Maker-checker approval tests covering role restriction, creator self-approval rejection, independent approval audit writes and insufficient remaining budget.
- Unknown and incomplete mission rejection.
- Repeated-claim replay behavior and concurrent claim loser handling.

These tests exercise service logic with mocked Prisma boundaries. They do not replace PostgreSQL integration tests, real concurrent-transaction tests, API authorization tests or browser tests. The test suite has not been executed in this environment; GitHub Actions currently reports no workflow runs.

## Verification status

No local installation, Prisma generation/migration application, TypeScript build, automated tests, concurrency tests or browser smoke tests have been performed in this environment. The implementation is not build-verified or production-ready. The owner plans to run local verification after the coding milestones are complete; until then, all commits must be reviewed carefully and verification claims must remain explicit.

## Paper-trading foundation delivered

- Prisma models and migration for isolated paper accounts, synthetic instruments, positions, orders and cash ledger entries.
- Seeds BTC/USD, ETH/USD and SOL/USD as fixed synthetic demonstration instruments.
- Creates an auditable virtual starting cash allocation of 10,000 USD per user.
- Adds authenticated market, portfolio and market-order endpoints.
- Implements integer micro-USD and quantity-unit calculations, fee-inclusive position cost basis and realized/unrealized simulated P&L.
- Applies server-side fee, spread and slippage assumptions; no floating-point arithmetic is used for balances or execution calculations.
- Enforces 1,000 simulated USD maximum order notional, 20 orders per UTC day, non-negative cash and no short selling.
- Uses atomic daily order slots and conditional position updates to reduce concurrent-order race conditions.
- Makes order and cash-ledger records immutable and binds idempotency keys to the original order payload.
- Adds the authenticated Paper Trading web workspace with synthetic-data warning, order form, portfolio and order history.

## Paper-trading boundaries

No exchange API, live market data, real funds, deposits, withdrawals, transfers, partial fills, limit/stop orders, backtesting or AI execution is connected. All prices and performance are synthetic demonstration data.

## Account profile foundation delivered

- Adds authenticated `GET /api/v1/users/me` and `PATCH /api/v1/users/me` endpoints.
- Allows the signed-in user to update only their display name.
- Adds a Settings screen showing account email, role, status, verification state and account creation date.
- Updates the dashboard profile label after a successful profile change.
- Prevents email, role, account status and verification-state changes through this endpoint.
- Clears profile data on account changes and ignores responses from stale sessions.

Email verification, password recovery, email changes, MFA and session revocation remain outstanding identity work.

## Virtual mining simulation foundation delivered

- Adds per-user virtual mining sessions with a database-enforced one-active-session limit.
- Adds server-time accrual at a fixed demonstration rate of one simulated credit per hour.
- Uses integer micro-units and an immutable, idempotency-keyed accrual ledger.
- Adds authenticated start, stop and status endpoints with endpoint-specific rate limits.
- Adds a Mining workspace showing simulated balance, output rate, session state and accrual history.
- Refreshes active session status periodically; the API, not the browser, calculates elapsed output.
- Labels output as non-redeemable simulated credits and explicitly states that no real mining, token issuance or blockchain integration exists.

The simulation is not an APKYA token ledger, real mining service, proof-of-work implementation, mining pool client, investment product or cash-equivalent balance. Its rate and hashrate are fixed demonstration parameters and are not production economic settings.

## Account verification and recovery foundation delivered

- Registration creates an unverified account and no longer issues an access token before verification.
- Adds single-use email verification links with a 24-hour expiry.
- Blocks login and protected API access until the account email is verified.
- Adds resend-verification and forgot-password endpoints with generic responses and endpoint rate limits.
- Adds single-use password reset links with a 60-minute expiry.
- Stores only SHA-256 hashes of random one-time tokens.
- Adds a per-user token version; resetting a password increments it and invalidates previously issued access tokens.
- Adds SMTP delivery configuration and production startup validation. Development may log one-time links to API process output when SMTP is not configured.
- Adds frontend registration, verification-link handling, resend verification, forgot-password and reset-password screens.
- Backfills accounts that existed before this migration as email-verified to avoid locking out existing development accounts.

MFA, email-change verification, suspicious-login notifications, CAPTCHA/risk controls and scheduled cleanup of expired session/token records remain outstanding.

## Secure session management implemented on `feat/secure-session-management`

- Adds server-side `AuthSession` and `RefreshToken` persistence.
- Login creates a 30-day device session and issues a short-lived access JWT bound to that session.
- Refresh tokens are opaque random values stored only as SHA-256 hashes and rotated on every refresh.
- Refresh-token reuse revokes the affected session family; session revocation invalidates access JWTs on the next protected API request.
- Password reset revokes every active device session and refresh token as part of the password-change transaction.
- Web refresh tokens are delivered only through an HttpOnly cookie; production cookies are Secure and SameSite=None, and refresh/logout endpoints validate the browser Origin against `WEB_ORIGIN`.
- Adds logout, logout-all, list-sessions and revoke-session endpoints.
- Web app restores sessions on startup, retries protected API requests after a 401 by refreshing, and exposes active-device revocation in Settings.
- Access tokens remain in application memory; refresh tokens are not exposed to browser JavaScript or browser storage.

Not yet implemented: native iOS/Android secure-storage token transport, MFA, email change, device trust/risk scoring, session expiration cleanup, security-event notifications, and a formal cross-browser/cross-tab concurrency test suite. These changes have not been locally built or tested; CI status must be checked before merge.


### Automated test coverage added

- Node test-runner unit tests cover session creation, successful refresh-token rotation, replay-triggered session-family revocation and password-reset session revocation.
- GitHub Actions now runs the API unit tests after the web/API build. CI execution is pending; test code has not been executed locally.


## Admin user-management implementation

- Adds an administrator user directory with email/display-name/ID search, role/status filters and cursor pagination.
- Adds account detail view with verification, sign-in and recent device-session metadata.
- Adds reason-required suspension, reactivation and account closure operations.
- Adds super-admin-only role changes; the API never grants SUPER_ADMIN and prevents self-modification or changes to SUPER_ADMIN accounts.
- ADMIN accounts can manage only USER and SUPPORT accounts; SUPER_ADMIN can manage lower-privilege accounts.
- Account status and role changes increment tokenVersion and revoke active sessions/refresh tokens.
- Each mutation records actor, target, reason and before/after snapshots in the existing audit table within the same transaction.
- Adds a PostgreSQL trigger that rejects UPDATE and DELETE against AdminAuditLog.
- Adds Node test-runner unit tests for privilege boundaries, self-modification protection, session revocation and audit writes.

The branch has not yet passed CI, Prisma migration deployment, TypeScript build, browser tests or PostgreSQL-backed concurrency tests. MFA for privileged staff, first-super-admin bootstrap, maker-checker approvals and independent audit export remain open production gates.


## Admin configuration center delivered

- Adds versioned platform configuration records and a PostgreSQL migration.
- Adds strict schema validation for country, currency, network, payment-provider sandbox, ad-provider sandbox and feature-flag registries.
- Rejects unknown configuration fields, duplicate codes, invalid references and enabling countries without compliance approval evidence.
- Rejects raw provider credentials; accepts secret-manager references only and strips references from public snapshots.
- Adds reason-required draft, independent approval, rejection and publication endpoints.
- Requires a different SUPER_ADMIN from the draft creator to approve; only the recorded approver may publish.
- Publishes atomically against the expected base version and supersedes the previous version.
- Adds a partial unique index ensuring one published version.
- Adds a public-safe configuration endpoint with bounded caching.
- Adds an Admin dashboard configuration editor and version/approval history using Astryx Card, Button, Badge, Heading and Stack components.
- Adds structured currency, country, blockchain-network, payment-provider and advertising-provider forms for creating, editing and removing catalogue entries.
- Prevents removal of referenced currencies/countries; country activation stays locked until compliance approval and an evidence reference are recorded; new countries and networks start disabled.
- Restricts provider modes to DISABLED/SANDBOX and provider credential inputs to secret-manager reference URIs; no raw secret values are accepted by the editor.
- Keeps feature flags in the advanced JSON editor; API-side Zod validation remains authoritative.
- Pins Astryx Core and Neutral theme to 0.7.37 and adds the StyleX peer dependency; existing ApkayA branding and shell remain in place.

The configuration registry is not a live payments or provider integration. Production payment, deposit, withdrawal, real-mining, token-transfer, live-trading and rewarded-ad flags are rejected by the current schema. Structured feature-flag controls, provider adapters, secret-manager connectivity, signed snapshots, rollback tooling and independent audit export remain future work.


## Reward expiry, reversals and fraud review on the current development branch

- Adds optional `Mission.rewardExpiresAt`. The absolute expiry timestamp is snapshotted when a user completes the mission and inherited by the later claim, so later campaign edits cannot retroactively alter earned progress. Existing missions and credits remain non-expiring unless explicitly configured; no duration is assumed.
- Adds `RewardLedgerEntry.expiresAt` and a self-reference to the original credit for compensating reversals. The append-only reward ledger is never updated or deleted.
- Adds a cursor-paginated, idempotent, SUPER_ADMIN-only expiry processor at `POST /api/v1/admin/reward-expiry/process`. It appends a negative REVERSAL entry when the current balance can cover the remaining expired amount. If the balance is insufficient, it opens a high-severity fraud-review case and leaves the account balance unchanged.
- Adds fraud case creation, listing, detail and update APIs. Cases can link ledger entries belonging to the subject user, include structured evidence metadata, be assigned to active ADMIN/SUPER_ADMIN staff and transition OPEN → IN_REVIEW → RESOLVED/DISMISSED.
- Adds manual reversal requests for positive MISSION_CLAIM or ADMIN_ADJUSTMENT entries. Pending requests reserve part of the source credit so concurrent requests cannot exceed the original award.
- Reversal approval/rejection is SUPER_ADMIN-only and maker-checker enforced. The requester cannot decide their own request. Approval checks source-credit capacity and available points balance, then atomically debits the account, appends a negative REVERSAL ledger entry linked to the source, updates the request and records an audit event.
- Adds database relations and constraints for fraud cases, case-to-ledger links, reversal requests, idempotency keys and positive reversal-request amounts.
- Adds six mocked service tests covering requester self-approval protection, reversal over-allocation, independent reversal application, invalid fraud-case transitions, expiry balance shortfall escalation and successful expiry reversal.

Current limitations:
- Expiry processing is manually triggered; no scheduled worker or retry/alert operations are installed.
- The campaign expiry timestamp is supported by the API, but the Admin UI does not yet expose an expiry-date editor.
- No default expiry duration, advance notice, grace period, point-consumption ordering or customer appeal policy has been approved.
- No points-spending or redemption flow exists. The current shortfall behavior deliberately fails closed instead of creating a negative balance.
- Fraud review is a human-operated case workflow, not automated fraud scoring or device/account graph detection.
- The branch has not been locally built, Prisma-validated, migrated against PostgreSQL or tested. The mocked tests are not claimed as passing.


## Reward-risk Admin workspace and creator-promotion planning — 29 December 2026

### Repository / merge-chain clarification

PR #20 was merged into main. PR #21 was then merged into the PR #20 branch, not directly into main. This working branch is based on the PR #21 merge commit so the reward-expiry, reversal and fraud-review backend is included in the proposed change set. Do not treat PR #21 as already present on main until this branch's changes are reviewed and merged through a PR targeting main.

### Admin reward-risk workspace UI

- Adds a React Admin reward-risk workspace connected to the existing reward-case, reversal-request and expiry-processing endpoints.
- Displays a manual fraud-case queue with status, user, severity/category context and linked-ledger counts.
- Opens case details and linked ledger entries; supports OPEN → IN_REVIEW and IN_REVIEW → RESOLVED/DISMISSED with required resolution notes and operator reason.
- Displays reversal requests and exposes approve/reject controls only to SUPER_ADMIN users who are not the requester. The API remains authoritative for maker-checker enforcement.
- Exposes a SUPER_ADMIN-only, reason-required, bounded expiry batch action with confirmation and review-required count feedback.
- Keeps fraud determinations human-operated; no automated scoring or automatic account suspension is introduced.

This UI has not yet been locally built or browser-tested. It depends on the reward-risk backend and Prisma migration already included in the branch ancestry.

### Creator Promotion Marketplace — proposed, not implemented

- Adds a product and technical specification for a sponsored creator-discovery marketplace using ApkayA-owned promotional placements.
- Explicitly excludes paid or rewarded YouTube views, watch time, subscribers, likes, comments, shares, sub4sub, view exchanges, bots, forced playback and metric guarantees.
- MVP proposal uses creator-submitted metadata and destination links, manual pre-approval, sponsored disclosure, internal sandbox budgets and reporting limited to ApkayA placement delivery.
- No YouTube OAuth, YouTube Analytics ingestion, YouTube API data or reward integration is included in the first phase.
- Commercial campaigns remain disabled until country-level legal review, provider approval, moderation operations, budget/ledger controls, privacy assessment and security review are complete.

See CREATOR_PROMOTION_MARKETPLACE.md. Official policy references include YouTube's Fake Engagement policy and YouTube API Services Developer Policies. The policy documents must be rechecked before each release.

### Verification status

No local build, Prisma validation, migration application, automated test execution or browser smoke test has been performed for this working branch. The new Admin workspace is code-complete as an initial UI integration but remains unverified. Do not describe the workspace or marketplace as production-ready.


## Creator Promotion API foundation — 29 December 2026

- Adds a Prisma campaign model and migration for creator-submitted promotional campaigns with DRAFT, PENDING_REVIEW, APPROVED, REJECTED, PAUSED and CANCELLED lifecycle states.
- Adds authenticated creator endpoints to create, list, read, edit and submit campaigns.
- Creator submission requires an active, email-verified standard USER account, content-rights confirmation and policy acceptance.
- Adds an ADMIN/SUPER_ADMIN moderation queue and approve/reject/pause endpoints with required reasons and append-only administrator audit records.
- Enforces campaign ownership, allowed status transitions, strict HTTPS YouTube host/path validation and canonical video URL normalization.
- No public discovery feed, delivery/placement serving, billing, creator payouts, thumbnail uploads, YouTube OAuth/API/Analytics, playback tracking or reward triggers are implemented.
- The API intentionally contains no field or event for YouTube subscribers, views, likes, comments, shares or watch time. It cannot be used to buy or reward those metrics.

### Verification status

No local TypeScript build, Prisma validation/generation, migration application, automated test execution or browser/API smoke test has been run. Tests were added for URL validation, verified creator gating, policy acceptance and moderation-state guards, but remain unexecuted. The migration and API must pass CI before this branch is considered ready for merge. Public campaign serving and commercial activation remain disabled.


## Account MFA hardening — implementation in progress

A separate `feat/account-mfa-hardening` branch now contains an initial TOTP MFA implementation:
- AES-256-GCM encrypted authenticator secrets using the dedicated `MFA_ENCRYPTION_KEY` deployment secret.
- Password-first login followed by a five-minute, one-time MFA challenge; normal access/refresh credentials are not issued before second-factor success.
- TOTP verification with adjacent time-step tolerance and a persisted counter to reject TOTP replay.
- Ten one-time recovery codes stored as SHA-256 hashes and consumed transactionally.
- Authenticator enrollment, confirmation and password-plus-TOTP disable endpoints.
- Web sign-in challenge and initial Settings enrollment/disable UI.
- Active sessions are revoked and the user's token version is incremented when MFA is disabled.

This is an initial implementation, not a completed security milestone. Recovery-code rotation, step-up MFA on privileged actions, password re-entry before enrollment, security notifications, startup validation and key-rotation procedures remain outstanding. The migration, Prisma client generation, TypeScript build, tests, browser flow and PostgreSQL concurrency behavior have not been verified. CI remains intentionally deferred until the project is approximately 95% complete, as requested. Do not merge or enable MFA in production until these remaining gates are completed and reviewed.


### MFA hardening continuation

The initial MFA slice has been extended on the same feature branch:

- MFA setup now requires password re-entry and pending enrollment secrets expire after ten minutes; expiry is checked again inside the activation transaction.
- Recovery codes now carry 80 bits of random entropy each, are hashed at rest, and can be rotated after password and TOTP verification. Rotation invalidates all previous codes transactionally.
- Added a session-bound MFA step-up endpoint. Successful verification consumes a fresh TOTP counter and records a five-minute verification window on the current session.
- Sensitive administrator mutations now require recent MFA step-up: account suspension/reactivation/closure/role changes; mission create/update/approve/reject; platform configuration draft/approve/publish/reject; reward-case and reversal actions; reward expiry processing; and creator promotion approve/reject/pause.
- Admin mutations are blocked for accounts that have not enrolled MFA. Read-only admin endpoints remain available subject to existing role authorization.
- Added UI controls for password-confirmed MFA enrollment, recovery-code rotation and step-up verification.
- Added focused automated test files for MFA secret encryption/decryption and tamper detection, recovery-code rotation, and step-up guard authorization. These tests have not been run.

The current branch remains unverified. No Prisma client generation, schema validation, migration execution, TypeScript build, unit tests, browser tests or CI have been run. The follow-up migration is additive and leaves the already-merged initial MFA migration unchanged. Review must specifically verify Nest guard dependency injection in both AdminModule and PromotionsModule, Prisma relation/filter compatibility, atomicity under concurrent requests, and all admin mutation routes before merge.
