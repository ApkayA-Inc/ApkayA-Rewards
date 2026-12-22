# ApkayA Rewards — Delivery Master Plan

**Status:** Proposed execution plan  
**Priority:** Complete and stabilize ApkayA Rewards before resuming B:UNBOUND episode production or expanding the RPG content programme.  
**Planning rule:** Phases are dependency gates, not calendar promises. Do not invent delivery dates without confirmed staffing, budget, provider access and legal decisions.

## 1. Product outcome

Deliver a secure, maintainable, mobile-responsive ApkayA Rewards platform with:
- Public product website and user onboarding.
- Authenticated user dashboard and profile.
- Rewards catalogue, missions, progress and reward history.
- Wallet experience with a safe internal ledger foundation and clearly gated money movement.
- Mining experience that accurately distinguishes simulation from verified real cloud-mining services.
- Game Hub foundation, character collection and progression data model.
- Admin control plane for product configuration and operations.
- Observability, support, audit trails, testing, deployment and recovery procedures.

The longer-term product includes fiat/crypto wallets, user-to-user transfers, deposits/withdrawals, approved payment methods, real mining where independently verified, APKYA token utility, narrative episodes, summoning, equipment, enhancement, PvE, PvP, guilds, events and optional NFTs. These are not all first-release capabilities.

## 2. Release definition

“Fully running” must mean the agreed first release works end-to-end in its approved operating mode—not that every future financial, blockchain or game feature is already live.

### Release A — Operational platform MVP
- Public site, registration, login, logout, recovery and profile.
- Responsive dashboard with real authenticated API data.
- Rewards catalogue and server-authoritative sandbox missions.
- Non-redeemable, clearly labelled demo/reward points until funding, redemption and legal rules are approved.
- Wallet screens in sandbox/read-only mode; ledger architecture and test environment implemented before any value-bearing feature.
- Mining education/preview area; simulation unmistakably labelled and isolated from any real mining product.
- Game Hub shell and account/collection foundation; no production token purchases or competitive real-value economy.
- Admin users/roles, configuration, content, feature flags and audit trail.
- CI, automated tests, monitoring, backups, support and incident playbooks.

### Release B — Approved partner and money movement
Only after country-specific legal and provider approvals:
- Provider-hosted or otherwise approved deposits/withdrawals.
- Internal user-to-user transfers if permitted by the legal/custody model.
- Reconciliation, holds, limits, fraud review, disputes and finance operations.
- Production ledger and treasury controls with independent review.

### Release C — Rewards monetization and mobile
- Approved ad networks and placements, signed callbacks and fraud controls.
- Funded reward budgets, campaign scheduling, referrals and loyalty tiers.
- Mobile apps sharing backend contracts and design tokens.
- Push notifications, localization and mobile release governance.

### Release D — Game episodes and full gamification
- Narrative episode framework and chapter progression.
- Character acquisition/summoning, collection, rarity, star ranks, levels, skills and gear.
- PvE encounters, events, guild progression and leaderboards.
- Asynchronous PvP only after server-authoritative resolution, anti-cheat, moderation and fairness testing.
- APKYA spend/use only after token/reward legal and economic decisions. The game must remain playable without speculative token value.
- NFTs remain optional and later, never a core dependency.

### Release E — Conditional real mining and token ecosystem
- Real mining only with verified operator capacity, contracts, costs, measurement, customer allocation and payout reconciliation.
- APKYA issuance/transferability only after legal classification, approved tokenomics, smart-contract audit, custody/governance and monitoring.
- NFT interoperability only after separate legal, security and user-protection review.

## 3. Execution phases and exit gates

### Phase 0 — Product and operating-model lock
**Deliverables**
- First-release scope and country decision.
- Legal entity, operator, custody and responsibility map.
- Revenue and reward funding model.
- Provider shortlist and written permitted-use confirmation.
- User roles, admin roles, support model and privacy/retention requirements.
- Approved UI screen inventory and acceptance criteria.

**Exit gate:** Owners sign off on the first release and explicitly list features that remain disabled.

### Phase 1 — Engineering foundation
**Deliverables**
- Pinned dependencies, lockfile, consistent scripts and CI.
- Feature-based web app structure, routing, shared components and typed API client.
- Backend service, environment validation, OpenAPI and health checks.
- PostgreSQL schema and migrations; Redis/queue only where justified.
- Authentication, authorization, sessions, profile and consent.
- Development/staging environments and secret management.

**Exit gate:** A user can register, verify as required, sign in, access only their own profile, sign out and recover access through tested flows.

### Phase 2 — Core platform and rewards
**Deliverables**
- User dashboard backed by API.
- Reward catalogue, mission definitions, eligibility and progress.
- Idempotent reward claims, caps, expiry and history.
- Admin campaign/content configuration and audit trail.
- Fraud signals, rate limits and abuse review workflow.
- Notifications and support foundation.

**Exit gate:** A test user completes an eligible mission; the server validates it; the reward is recorded once; the user sees accurate history; an admin can audit the decision.

### Phase 3 — Wallet and financial foundation
**Deliverables**
- Double-entry ledger, per-asset accounts, journal entries, holds and compensating reversals.
- Statement/history APIs and finance operations interface.
- Reconciliation engine and exception queue.
- Payment-provider adapter interface and sandbox integration tests.
- Country-specific limits and feature flags.

**Exit gate:** Ledger invariants, replay tests, idempotency tests and reconciliation pass. Real movement stays disabled until external approvals are documented.

### Phase 4 — Admin and operational readiness
**Deliverables**
- RBAC/ABAC, least privilege and separation of duties.
- Versioned catalogues, approval workflow, audit logs and rollback.
- Provider, currency, country, network, reward and game-content configuration.
- Monitoring, alerting, backups, restore drills, incident response and support runbooks.

**Exit gate:** Operators can safely configure and audit the platform without direct database edits or exposure of provider secrets.

### Phase 5 — Controlled production launch
**Deliverables**
- Production infrastructure and release pipeline.
- Security assessment and remediation.
- Legal/provider sign-offs for enabled functions.
- Terms, privacy notice, disclosures, support and incident contacts.
- Load, recovery and operational drills.
- Limited cohort rollout with rollback/kill switches.

**Exit gate:** Formal go/no-go signed by product, engineering, security, operations and legal/compliance owners.

### Phase 6 — Mobile and monetized rewards
Proceed after web MVP stability. Reuse API contracts; do not fork business rules into mobile clients.

### Phase 7 — Episodes and gamification
Proceed after core platform stability. Build the episode/game content pipeline and gameplay systems as a distinct bounded context with server-authoritative progression.

### Phase 8 — Conditional mining, token and NFT capabilities
Independent business cases and approval gates; these do not block the operational MVP.

## 4. Critical path

Product/country decisions → architecture and security foundation → auth and data model → rewards and admin → ledger and reconciliation foundation → testing and operational readiness → controlled release.

The game episode pipeline and rich gamification can be developed after core account, identity, configuration and economy services are stable. Do not make wallet/token integration a prerequisite for basic game progression.

## 5. Workstream ownership

Assign named owners before execution:
- Product owner: scope, priorities, acceptance and partner approvals.
- Engineering lead: architecture, code quality, delivery and technical decisions.
- Backend lead: identity, APIs, ledger, rewards and provider adapters.
- Frontend lead: web UX, accessibility, API integration and responsive behavior.
- Game lead: episode system, progression, combat and content pipeline.
- Security lead: threat model, access controls, testing and incident readiness.
- Finance/compliance owner: provider approval, ledger controls, legal obligations and reconciliation.
- Operations/support owner: deployment, monitoring, customer support and runbooks.

One person may hold multiple roles in a small team, but approval duties for sensitive financial actions must remain separated.

## 6. Project controls

- Every feature has an owner, user story, acceptance criteria, API/data impact, test plan and release flag.
- Track work as **Not started / In progress / Blocked / In review / Done**.
- “Done” requires code, tests, docs, monitoring, security review where relevant and verified behavior.
- Never mark a provider integration complete based only on a successful API call; verify settlement and reconciliation.
- Never use UI-only values as account state.
- Do not activate a feature because its screen is present.
- Keep B:UNBOUND creative production separate from ApkayA Rewards delivery. Do not silently merge its canon or characters into the game.

## 7. Success measures

- Registration and onboarding completion.
- Crash-free sessions and page performance.
- Mission completion and repeat engagement.
- Reward liability versus funded budget.
- Fraud loss and false-positive rates.
- Ledger balancing and reconciliation exception rate.
- Support response and resolution time.
- Admin change traceability.
- Game retention and fairness once released.
- Security findings, remediation time and incident frequency.

## 8. Immediate next step

Start with Phase 0 decisions and Phase 1 foundation. Do not begin a broad feature expansion until the repository is converted from a UI prototype into a testable application with a backend and persistent data.
