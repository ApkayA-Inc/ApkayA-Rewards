# Rewards, Advertising and Fraud Controls

**Status:** Product and engineering specification. Ad networks and offer providers are not yet selected or approved. Reward case management, maker-checker reversal requests and opt-in reward expiry processing are implemented in the current development branch; automated fraud scoring and provider event verification are not.

## 1. Reward funding principle

Every redeemable reward liability must be funded by verified revenue, an explicitly approved marketing budget, or disclosed reserves. Do not fund rewards from assumed token appreciation, future deposits, unverified mining yield, or new-user money. Reward points in Release A are sandbox-only and non-redeemable.

## 2. Reward types

- Daily check-in and streaks.
- Missions and engagement quests.
- Sponsored offers / offer walls, only where provider terms permit incentives.
- Referrals and invitation campaigns.
- Loyalty tiers and seasonal campaigns.
- Game progression rewards, kept distinct from wallet balances.
- Manual support adjustments with reason, approval and immutable audit.

Each reward rule includes:
- Campaign, country and audience eligibility.
- Start/end time, time zone and policy version.
- Reward asset/type, amount, funding source and total budget.
- Per-user, per-device, per-day and global caps.
- Eligibility event and server-side validation method.
- Pending/review/approved/rejected/expired state.
- Reversal/chargeback behavior and dispute path.
- Required user disclosures and provider policy reference.

## 3. Mission lifecycle

Draft → validated → approved → scheduled → active → paused/ended → archived.

A claim must be evaluated by the backend. The client can report an event, but cannot decide that an event qualifies or set its reward amount. Store event identity, source, timestamp, validation result, risk indicators, idempotency key and policy version.

## 4. Advertising / offer network integration

Before onboarding a provider, obtain written answers on:
- Whether incentivized traffic and reward-based engagement are permitted.
- Permitted placement formats, user actions and reward disclosure.
- Prohibited traffic sources, incentivized clicks, installs, impressions or misleading prompts.
- Required app/site review, publisher IDs, attribution and callback rules.
- Fraud deductions, clawbacks, payout threshold, settlement delay and dispute window.
- Data sharing, device identifiers, consent, retention and subprocessor terms.

Never assume that a network permits rewarded traffic because it offers an API. Never pay users for invalid clicks, fabricated impressions, prohibited installs or actions the network disallows.

## 5. Callback security

- Validate provider signature using the documented raw request format.
- Validate timestamp and replay protection.
- Deduplicate provider event IDs.
- Match placement, campaign, user attribution, event type and amount to server-side rules.
- Store only necessary evidence and hashes.
- Delay reward posting until required validation/settlement state is met.
- Quarantine malformed, duplicate, high-risk or mismatched events.
- Never trust query parameters or browser redirect pages as proof of completion.

## 6. Fraud and abuse signals

Signals can include repeated device/account patterns, emulator or automation indicators, impossible event velocity, referral rings, self-referrals, geo mismatch, suspicious IP reputation, duplicate provider events, chargeback history and abnormal reward-to-revenue ratios.

Signals are not automatic proof. Use risk tiers:
- Low: accept within configured caps.
- Medium: delay reward or request additional verification.
- High: hold claim for trained review.
- Confirmed abuse: reject/reverse according to published terms and preserve evidence.

Avoid discriminatory profiling. Document lawful purpose, retention, appeal process and false-positive review.

## 7. Admin controls

- Campaign budgets and caps are immutable once active except through a new approved version.
- High-risk changes require second-person approval.
- Operators cannot approve their own reward budget increase or manual high-value adjustment.
- Kill switch pauses provider placements or campaign claims without corrupting historical records.
- Audit logs capture actor, approver, reason, before/after hash, version and timestamp.

## 8. Metrics

Track funded budget, earned liability, provider-reported revenue, settlement received, invalid event rate, duplicate rejection, chargeback/clawback rate, fraud loss, review queue age, false-positive appeals and reward cost per retained user.

## 9. Acceptance tests

Test invalid signatures, replayed callbacks, duplicate claims, expired campaigns, changed client reward amounts, referral loops, budget exhaustion, provider outage, late reversals, concurrent claims and admin self-approval attempts.


## 10. Implemented reward-risk controls (development branch)

The current API branch adds:
- Admin-managed fraud cases with severity, category, summary, structured evidence metadata, assignee, resolution notes and linked reward-ledger entries.
- A constrained case lifecycle: OPEN → IN_REVIEW → RESOLVED or DISMISSED. Closed cases cannot be edited or reopened through the current API.
- Manual reversal requests against positive reward credits. Requests reserve part of the source credit so concurrent requests cannot over-allocate the same credit.
- Independent SUPER_ADMIN approval or rejection. The requester cannot approve or reject their own request. Approval atomically debits the available points balance and appends a negative REVERSAL ledger entry referencing the source credit.
- Optional campaign-level absolute reward expiry timestamps. New credits inherit the configured timestamp; no expiry is applied by default.
- An idempotent expiry processor restricted to SUPER_ADMIN. It appends a negative compensating ledger entry only when the remaining expired amount is covered by the user's current points balance. A shortfall creates a high-severity review case and leaves the balance unchanged.

These controls do not constitute an automated fraud-detection system. Risk signals must be evidence for human review, not automatic proof of abuse. The expiry processor is currently manually triggered; do not schedule it until the expiry duration, notice, grace period, consumption ordering and appeal policies are approved. The current product does not implement points redemption or spending, so future redemption must add explicit lot-consumption allocation before expiry can safely reason about partially spent awards.

Evidence fields must contain minimal, purpose-limited metadata. Do not store passwords, access tokens, payment credentials, full identity documents, raw card data or unnecessary device/location data in case evidence.