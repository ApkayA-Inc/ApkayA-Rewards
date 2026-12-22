# ApkayA Rewards — Delivery Master Plan

**Status:** Proposed execution plan incorporating confirmed product direction (23 December 2026).  
**Priority:** Complete ApkayA Rewards before resuming B:UNBOUND episode production or expanding the RPG content programme.  
**Planning rule:** Phases are dependency gates, not calendar promises. Do not invent delivery dates without confirmed staffing, budget, provider access and legal decisions.

## 1. Confirmed product direction

The product owner has confirmed:
- International market ambition, with country-by-country rollout.
- Both non-redeemable points and redeemable rewards, kept in separate economies.
- Virtual mining simulation plus a future real mining service delivered by an established partner.
- APKYA mainnet launch as the intended product target, subject to all launch gates.
- Paper trading and AI strategy simulation first; no live trading in the initial scope.
- Web, Android and iOS platforms.

These directions do not establish country eligibility, licensing, provider approval, token rights, mining capacity or production readiness. See the [Open Decisions Register](OPEN_DECISIONS_REGISTER.md).

## 2. Product outcome

Deliver a secure, maintainable international-ready ApkayA Rewards platform with:
- Public product website and user onboarding.
- Authenticated user dashboard and profile.
- Rewards catalogue, missions, separate point/redeemable reward states and history.
- Wallet experience with a safe ledger foundation and clearly gated money movement.
- Mining experience that distinguishes simulation from a verified partner-operated real service.
- APKYA token design, testnet and audit workstream before any mainnet launch.
- Paper-trading simulator with AI strategy proposals and deterministic risk controls.
- Game Hub foundation and RPG progression.
- Responsive web, Android and iOS clients sharing APIs and domain rules.
- Admin control plane, observability, support, audit trails, testing, deployment and recovery.

## 3. Release definitions

“Fully running” means the agreed release works end-to-end in its approved operating mode—not that every future financial, blockchain or game feature is already live.

### Release A — Partner demonstration / non-financial operational MVP
- Public website, registration, login, logout, recovery and profile.
- Responsive dashboard backed by real authenticated API data.
- Rewards catalogue and server-authoritative sandbox missions.
- Separate non-redeemable points and disabled redeemable-reward preview; no claim of cash value.
- Wallet screens in sandbox/read-only mode with a double-entry ledger foundation.
- Mining simulation clearly labeled and separated from any real mining product.
- Paper-trading simulator with virtual balances and clearly labeled simulated P&L.
- Game Hub shell and account/collection foundation; no production token purchases.
- Admin roles, configuration, content, feature flags and audit trail.
- CI, automated tests, monitoring, backups, support and incident playbooks.
- Responsive web is the first delivery surface; Android and iOS are part of the target product and must be included in architecture, design and release planning.

### Release B — Identity, country policy and international readiness
- Country/feature eligibility service and supported-country matrix.
- Localization, terms versioning, privacy and user eligibility controls.
- KYC/KYB/age verification only where the feature and jurisdiction require it.
- Country-specific provider capability and feature flags.
- Support and complaint operations for each enabled market.

### Release C — Approved redeemable rewards and payments
Only after country-specific legal and provider approvals:
- Defined redeemable asset, funding reserve, conversion, limits, fees and redemption rules.
- Provider-hosted or otherwise approved deposit/redemption flows.
- Reconciliation, holds, fraud review, disputes and finance operations.
- Internal transfers only if explicitly approved under the custody/legal model.

### Release D — Advertising monetization and mobile applications
- Approved ad networks and placements, signed callbacks and fraud controls.
- Funded reward budgets, campaign scheduling, referrals and loyalty tiers.
- Android and iOS apps sharing backend contracts and design tokens.
- Push notifications, localization, app-store compliance and mobile release governance.

### Release E — Real mining partner service
- Real mining only with verified operator capacity, contracts, costs, measurement, customer allocation, payout method and country approval.
- Clear fees, risk, downtime, termination and refund disclosures.
- Pilot limits, independent reconciliation and emergency pause.

### Release F — APKYA mainnet launch
- Final legal classification, utility and token rights by jurisdiction.
- Chain, token standard, supply, allocation, vesting, mint/burn, governance and treasury policies.
- Testnet implementation, reproducible deployment, independent audit and remediation.
- Multisig/timelock, custody model, monitoring, incident response and user disclosures.
- Written legal/provider approvals and formal go/no-go before mainnet deployment or distribution.
- No exchange listing or liquidity promise is implied by a mainnet launch decision.

### Release G — Episodes and full gamification
- Narrative episode framework and chapter progression.
- Character acquisition/summoning, collection, rarity, star ranks, levels, skills and gear.
- PvE encounters, events, guild progression and leaderboards.
- Asynchronous PvP only after server-authoritative resolution, anti-cheat, moderation and fairness testing.
- Game must remain playable without speculative token value. NFTs remain optional and later.

### Release H — Trading expansion (conditional)
- Initial scope remains paper trading and AI strategy simulation.
- Any user-connected or live execution requires a separate legal, provider, security and risk approval. No customer-fund management is implied.

## 4. Execution phases and exit gates

### Phase 0 — Product and operating-model lock
**Deliverables**
- First launch countries and rollout order.
- Legal entity, contracting operator, custody and responsibility map.
- Revenue mix and funded reward model.
- Redeemable reward asset, rules and liability cap.
- Mining partner requirements and APKYA token design brief.
- Provider shortlist and written permitted-use confirmation.
- User roles, support model, privacy/retention requirements and acceptance criteria.

**Exit gate:** Product owner signs off on first-release scope; legal/compliance identifies features that must remain disabled.

### Phase 1 — Engineering foundation
- Pinned dependencies, lockfile, consistent scripts and CI.
- Feature-based web app structure, routing, shared components and typed API client.
- Backend service, environment validation, OpenAPI and health checks.
- PostgreSQL schema and migrations; Redis/queue only where justified.
- Authentication, authorization, sessions, profile and consent.
- Development/staging environments, secret management and country/feature policy foundation.

**Exit gate:** User registration, verification as required, sign-in, profile isolation, sign-out and account recovery pass automated tests.

### Phase 2 — Core platform and rewards
- User dashboard backed by API.
- Reward catalogue, mission definitions, eligibility and progress.
- Separate point and redeemable-reward domain models; redeemable path disabled.
- Idempotent claims, caps, expiry, history and funded campaign configuration.
- Admin campaign/content configuration, audit trail, fraud signals and support.

**Exit gate:** Test user completes a mission; server validates it; points are recorded once; user sees correct history; admin can audit the decision.

### Phase 3 — Wallet and financial foundation
- Double-entry ledger, per-asset accounts, journal entries, holds and reversals.
- Statement/history APIs and finance operations interface.
- Reconciliation engine and exception queue.
- Payment-provider adapter interface and sandbox integration tests.
- Country-specific limits and feature flags.

**Exit gate:** Ledger invariants, replay/idempotency tests and reconciliation pass. Real movement remains disabled until approvals.

### Phase 4 — Admin, country policy and operational readiness
- RBAC/ABAC, least privilege and separation of duties.
- Versioned catalogues, approval workflow, audit logs and rollback.
- Country, currency, provider, reward, mining partner and game-content configuration.
- Monitoring, alerting, backups, restore drills, incident response and support runbooks.

**Exit gate:** Operators configure and audit safely without database edits or secret exposure.

### Phase 5 — Controlled demonstration / beta
- Demo hosting, TLS, domain/subdomain, release pipeline and environment separation.
- Security assessment, privacy review and public disclosures.
- Limited cohort, support process, telemetry, rollback and feature kill switches.

**Exit gate:** Formal demo/beta go/no-go. This gate does not authorize financial or token features.

### Phase 6 — Android and iOS delivery
- Choose framework after technical spike.
- Implement both clients against shared API contracts.
- Secure session storage, push, deep links, accessibility, localization and device testing.
- App-store publisher account and policy review.

**Exit gate:** Both platforms pass store-policy, security, functional and crash-free release criteria.

### Phase 7 — Monetization and partner services
- Approved ads and sponsored missions.
- Redeemable rewards only after funded reserve and provider/legal approval.
- Real mining partner pilot only after evidence and contract review.

**Exit gate:** Each provider/service has written permitted-use evidence, tested reconciliation, support and independent sign-off.

### Phase 8 — APKYA mainnet launch
- Complete token economics, legal classification, chain selection, testnet, audits, multisig and monitoring.
- Mainnet deployment only after all gates pass.

**Exit gate:** Signed legal, security, finance, product and engineering release approval.

### Phase 9 — Game expansion and future trading decisions
- Full episode/gamification programme.
- Trading remains paper-only unless a separate regulated model is approved.

## 5. Critical path

Product decisions and country/entity model → architecture/security foundation → auth and data model → rewards/admin → ledger and reconciliation → demo and mobile → country-specific provider approvals → redeemable rewards/real mining/token launches only when independently ready.

## 6. Project controls

- Every feature has an owner, user story, acceptance criteria, API/data impact, test plan and release flag.
- Track **Not started / In progress / Blocked / In review / Done**.
- “Done” requires code, tests, docs, monitoring, security review where relevant and verified behavior.
- Never mark a provider integration complete based only on an API call; verify settlement and reconciliation.
- Never use UI-only values as account state or activate a feature because its screen exists.
- Keep B:UNBOUND creative production separate from ApkayA Rewards delivery.

## 7. Immediate next step

Resolve the high-priority items in [Open Decisions Register](OPEN_DECISIONS_REGISTER.md): first launch countries, legal entity, redeemable reward funding/asset, mining partner model, APKYA utility/tokenomics, custody/payment model, identity/eligibility, technical stack and ownership. Then begin Phase 1 with a narrow, testable vertical slice.
