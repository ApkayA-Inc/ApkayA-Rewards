# ApkayA Rewards — MVP Scope and Acceptance Criteria

**Release target:** Operational platform MVP (Release A in the Delivery Master Plan).  
**Status:** Proposed scope for partner/product approval.  
**Rule:** A feature is not included merely because its navigation item appears in the prototype.

## 1. In scope

### Public and identity
- Public landing pages explaining the product accurately.
- Registration, email verification before sign-in (current safe MVP engineering default; product approval pending), login and account recovery.
- Verification links expire and are single-use; password reset uses expiring, single-use links. Server-managed sessions and device revocation are implemented; MFA remains later identity-hardening work.
- User profile, locale, timezone, consent and account status.
- Session/device management and user-facing security settings.
- Clear terms, privacy and support entry points.

### Dashboard
- Real data from the authenticated API.
- Reward summary, mission progress, collection summary and recent activity.
- Loading, empty, error, stale-data and disabled-feature states.
- No fabricated live balances, mining statistics, streaks or owned items.

### Rewards
- Configurable reward catalogue and mission definitions.
- Daily/weekly caps, eligibility, expiry and campaign status.
- Server-side progress validation and idempotent claims.
- Reward history, pending/reviewed/approved/rejected/expired states.
- Sandbox points clearly labelled non-cash, non-transferable and non-redeemable until approved terms say otherwise.
- Fraud controls for repeated events, duplicate callbacks, device/account abuse and suspicious referrals.

### Wallet
- Wallet overview, asset catalogue, transaction-history layout and educational information.
- Sandbox balances only until ledger and operating approvals are complete.
- Data model designed for fiat, e-wallet and crypto assets with explicit asset/network identity and atomic units.
- Future scope includes deposit, withdrawal, QR receive, address management, fees, confirmations, explorer links and internal user-to-user send/receive.
- No production transfers or custody in Release A.

### Mining
- Clearly labelled simulation or educational preview.
- Simulation uses a separate namespace and cannot post to a real asset ledger.
- Real cloud mining is a separate conditional product requiring provider evidence, contracts, economics, disclosures and legal review.
- Never describe simulated output as mined cryptocurrency.

### Paper trading (simulation only)
- Internal paper-trading simulator with synthetic virtual balances; no deposits, withdrawals or customer funds.
- Simulated market orders record the synthetic data source and timestamp, spread, fees and slippage assumptions.
- Server-enforced limits reject orders that exceed the per-order cap, daily order cap, available virtual cash or sellable position. The initial simulator uses immediate full fills; partial-fill simulation is a later extension.
- Strategy/AI output is a proposal only; deterministic policy and risk checks govern simulated order acceptance.
- Clearly label virtual assets and simulated P&L in every screen and export.
- The current synthetic-price mode is explicitly labelled and timestamped; unsupported instruments or breached simulation limits block orders.
- Any future live market-data adapter must block stale quotes or degraded provider health before accepting simulated orders.
- No user-connected exchange accounts, live execution, investment advice or guaranteed-return claims in Release A.

### Game Hub foundation
- User game profile and collection data model.
- Sample/demo content clearly separated from real owned inventory.
- Feature flags for characters, episodes, PvE, PvP, summoning, equipment, enhancement, guilds and events.
- No paid random draws, real-value competitive rewards or NFT actions in Release A.

### Admin
- Admin authentication with mandatory strong MFA.
- Role-scoped access to users, campaigns, mission definitions, public catalogues, content, feature flags and audit events.
- Versioned configuration with validation, approval and rollback.
- No raw provider secrets in the browser or API responses.
- Sensitive operations require separation of duties and dual approval where defined.

## 2. Explicitly out of scope for Release A

- Holding or transmitting customer funds.
- Live deposits, withdrawals, swaps, custody or crypto transfers.
- Production user-to-user transfers.
- APKYA token sale, issuance, exchange listing or guaranteed value.
- Live mining contracts or payouts.
- NFT minting, custody or marketplace.
- Paid gacha/summons or loot boxes.
- Real-money PvP, wagering or prize pools.
- Unmoderated guild chat or user-generated content.
- Production mobile app-store release.
- Full narrative episode/gameplay content programme.

These items may be developed later under separate gates. Out of scope does not mean abandoned.

## 3. User journeys and acceptance tests

### Journey A — New user
1. Visitor opens the public site.
2. User creates an account with valid details.
3. User verifies the email address through a single-use link and completes required consent.
4. User signs in and lands on their own dashboard.
5. User signs out; protected routes become inaccessible.

**Accept when:** invalid inputs are rejected; verification is enforced; sessions are secure; another user cannot access the account by changing IDs; recovery does not reveal whether an email/phone exists.

### Journey B — Complete a mission
1. User opens an active mission.
2. UI shows objective, eligibility, reward, cap and expiry.
3. User completes the eligible action.
4. Server validates the event and records progress.
5. Claim is posted once and appears in reward history.

**Accept when:** replaying the same event cannot award twice; expired/disabled missions cannot be claimed; client-side edits cannot grant rewards; all adjustments are audited.

### Journey C — View wallet
1. User opens Wallet.
2. UI shows only their permitted assets and balances.
3. User opens a transaction detail.
4. Sandbox state is visibly labelled.

**Accept when:** balances derive from server-side ledger/query data; amounts use integer atomic units; no floating-point financial calculations; users cannot view another account's wallet; disabled rails cannot be initiated.

### Journey D — Admin updates a mission
1. Authorized operator drafts a mission change.
2. System validates schema, budget, dates and eligibility.
3. Required approver reviews and approves.
4. Published configuration becomes active at the effective time.
5. Audit log records actor, approver, reason and version.
6. Operator can roll back to the prior version.

**Accept when:** unauthorized roles cannot publish; an operator cannot approve their own high-risk change; secrets never appear in responses; rollback is traceable.

### Journey F — Place a paper-trading order
1. User opens the paper-trading workspace and sees a clearly labelled virtual portfolio.
2. User selects an allowed instrument and enters a simulated order.
3. Server validates account limits, instrument eligibility and market-data freshness.
4. Simulator records the order decision and simulated fill assumptions.
5. User sees the order lifecycle and simulated P&L, clearly separated from real assets.

**Accept when:** no real exchange order can be submitted; every simulated fill records its source/timestamp and fee/spread/slippage assumptions; stale data or risk-limit breaches reject the order; simulated balances cannot be withdrawn, transferred or redeemed; strategy output cannot bypass deterministic controls.

### Journey E — Game collection preview
1. User opens Game Hub.
2. UI shows only server-owned collection records or clearly labelled demo data.
3. User opens a character detail.
4. Unsupported actions remain disabled with explanation.

**Accept when:** client cannot create or modify owned inventory; collection state is persisted; demo content cannot be mistaken for purchased/earned assets.

## 4. Cross-cutting acceptance

- Responsive at agreed mobile, tablet and desktop breakpoints.
- WCAG 2.2 AA target for core journeys.
- All forms have validation, loading, success and error feedback.
- Every protected API checks authentication and object-level authorization.
- Every state-changing request is validated server-side.
- Sensitive actions are rate-limited and logged.
- Tests cover normal, invalid, duplicate, concurrent and failure paths.
- Monitoring and alerting cover API errors, auth abuse, reward anomalies and database health.
- Backups are encrypted and restore-tested.
- Production release has documented rollback and kill-switch steps.

## 5. Definition of done

A ticket is complete only when:
1. Behavior matches approved acceptance criteria.
2. Backend and frontend are integrated where required.
3. Automated tests pass.
4. Authorization and abuse cases are tested.
5. Logs/metrics and operator handling exist.
6. User-facing copy and accessibility states are complete.
7. Documentation and configuration examples are updated.
8. Feature is deployed to staging and verified.
9. Product owner accepts the result.

## 6. Release A go/no-go

Release A may launch only when identity, dashboard, rewards, admin, support, security, privacy and operational requirements are signed off. Wallet, mining, token and game features must remain accurately labelled and disabled where they are not approved or implemented.
