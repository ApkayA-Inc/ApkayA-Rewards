# ApkayA Rewards — AI Developer Handoff and Working Agreement

This document is the entry point for any AI coding agent, contractor or developer continuing the ApkayA Rewards repository. Read it before editing code.

## 1. Project identity

- Product: **ApkayA Rewards**.
- Repository: `ApkayA-Inc/ApkayA-Rewards`.
- Main branch: `main`.
- Primary product docs: `docs/apkaya-rewards/`.
- Separate creative IP: `docs/b-unbound-beyond-the-known-world/`. It is not the product's default game canon.
- Current repository state: React web app plus NestJS/PostgreSQL development API foundations for rewards, paper trading, virtual mining, verified accounts and secure browser sessions; still not a production app.

## 2. Mandatory first reads

Read in this order:
1. `README.md`
2. `docs/apkaya-rewards/README.md`
3. `docs/apkaya-rewards/REPOSITORY_AUDIT.md`
4. `docs/apkaya-rewards/DELIVERY_MASTER_PLAN.md`
5. `docs/apkaya-rewards/MVP_SCOPE_AND_ACCEPTANCE.md`
6. `docs/apkaya-rewards/PRODUCT_SPEC.md`
7. `docs/apkaya-rewards/PRODUCT_DECISIONS.md`
8. `docs/apkaya-rewards/ARCHITECTURE.md`
9. `docs/apkaya-rewards/BACKEND_AND_API_IMPLEMENTATION.md`
10. `docs/apkaya-rewards/DATA_MODEL.md`
11. `docs/apkaya-rewards/ADMIN_CONFIGURATION.md`
12. `docs/apkaya-rewards/SECURITY_COMPLIANCE.md`
13. `docs/apkaya-rewards/QA_SECURITY_AND_RELEASE_PLAN.md`
14. `docs/apkaya-rewards/EPISODES_AND_GAMIFICATION_PLAN.md`

## 3. Product priorities

1. Make the core ApkayA Rewards platform operational and secure.
2. Establish identity, backend, persistent data, admin operations and server-authoritative rewards.
3. Build a correct ledger foundation before enabling real-value wallet features.
4. Complete partner/legal/provider gates before enabling money movement, live mining or token issuance.
5. Once the platform is stable, resume episode production and expand the game/gamification workstream.
6. Keep B:UNBOUND creative development separate and paused unless the product owner explicitly resumes it.

## 4. Product intent to preserve

- Hybrid rewards and entertainment ecosystem.
- Rewards: daily check-ins, missions, offers, referrals, loyalty and campaigns, subject to network rules and funded budgets.
- Wallet target: fiat/e-wallet/crypto views; future deposits, withdrawals, QR receive, transaction history and internal user-to-user send/receive. No live money movement without approvals and ledger controls.
- Mining: virtual simulation and a separately verified real cloud-mining service. Never present simulation as real mining.
- APKYA: proposed hybrid reward/utility token; legal classification, supply, chain, utility, custody and transferability are unresolved.
- Game: original fantasy RPG with characters, summoning, rarity, star progression, equipment, enhancement, PvE, PvP, guilds and events. Full episodes/gamification are a later workstream.
- Admin: centrally configure gateways, supported countries, currencies, crypto networks, ad networks, rewards, game content and feature flags. Public UI updates from approved configuration; secrets remain server-side.
- Sustainable economics: rewards must be funded from verified revenue or disclosed reserves. Never promise returns or rely on token appreciation.

## 5. Non-negotiable engineering rules

- Do not claim that a feature is implemented because a screen exists.
- Do not use hardcoded sample values as real user/account state.
- Do not trust the client for balances, reward amounts, odds, inventory, ownership, roles or battle results.
- Use server-side authorization for every protected object and action.
- Use idempotency and immutable audit records for reward/financial state changes.
- Financial values use integer atomic units and explicit asset identifiers.
- Keep game progression, reward points, premium currency and crypto/fiat balances distinct.
- Never store private keys, seed phrases or provider secrets in source control or client bundles.
- No production payment, custody, mining, token or NFT feature without its own approval gate.
- Keep user privacy and data minimization central.
- Preserve existing design direction unless the product owner approves a redesign.
- Avoid speculative microservices and infrastructure complexity.
- Do not silently introduce B:UNBOUND characters, lore or trademarks into ApkayA game content.

## 6. How to work

Before a task:
- Inspect the current branch, tree, relevant code and existing docs.
- Identify the smallest complete vertical slice.
- State assumptions and unresolved decisions.
- Check whether the task crosses legal, financial, privacy or security boundaries.

During implementation:
- Work in a dedicated branch and use small, reviewable commits.
- Update tests and docs alongside code.
- Use migrations for schema changes; never manually mutate production data.
- Keep feature flags off by default for unapproved capabilities.
- Add loading, empty, disabled, error and success states.
- Do not expose credentials in logs or examples.

Before reporting completion:
- Run the documented build, tests, lint and security checks.
- Verify migrations from a clean database.
- Test authorization and replay/duplicate cases.
- Inspect the diff for unrelated changes.
- Update status docs with what was actually verified.
- Report exact commit/PR, test results, known gaps and manual steps.
- Never claim a deployment, provider approval, audit or test succeeded unless evidence exists.

## 7. Current implementation truth

The audited repository has:
- React + TypeScript + Vite UI prototype.
- One main UI component and CSS file.
- npm workspaces.
- One web build CI workflow.

It does not yet have:
- API/backend or database.
- Authentication or real account data.
- Admin console implementation.
- Live payment, wallet, transfer, mining or token services.
- Mobile application.
- Game runtime, episode engine or server-authoritative progression.
- Automated tests in the inspected tree.

## 8. First engineering assignment

Follow the Delivery Master Plan:
1. Confirm product/launch decisions and release A scope.
2. Pin dependencies and commit a lockfile; extend CI.
3. Design and implement API foundation, environment validation, PostgreSQL migrations and OpenAPI.
4. Implement identity, session handling, profile and consent.
5. Integrate the web app with real authenticated API data.
6. Implement rewards missions and idempotent claims.
7. Implement admin roles/configuration/audit.
8. Implement ledger foundations and sandbox statements.
9. Complete QA, security, operations and staged release.

Do not jump directly into token, real mining, NFT, paid gacha or PvP implementation.

## 9. Required handoff response format

For every completed task, report:
- **Scope completed**
- **Files changed**
- **Architecture/data impact**
- **Security and abuse controls**
- **Tests executed and results**
- **Deployment/migration requirements**
- **Remaining gaps**
- **Commit or pull request reference**

## 10. Instruction to future AI agents

Treat the documentation as the product's current written specification, but verify implementation against the code. If code and docs disagree, do not silently choose one: document the mismatch, explain its impact and request/record a product decision. Never rewrite product scope or remove a safety gate merely to make a demo appear complete.

## Latest implementation branch: account identity hardening

The `feat/identity-hardening` branch adds email verification and password recovery on top of the Rewards Engine, paper-trading simulator, account profile and virtual-mining work.

Engineering rules:
- Do not restore automatic access-token issuance at registration.
- Do not allow login or protected API access before email verification.
- Keep one-time tokens random, hashed at rest, expiring and single-use.
- Do not return raw verification or reset tokens from API endpoints.
- Production must use configured SMTP credentials and a verified sender; development-only link logging must never be enabled in production.
- Password reset must continue to increment `User.tokenVersion` so older JWTs are rejected.
- Preserve generic forgot-password and resend-verification responses.
- Do not treat email verification as KYC/AML or payment-provider approval.

## Latest implementation branch: secure session management

The `feat/secure-session-management` branch builds on email verification and password recovery. It adds database-backed sessions, rotating opaque refresh tokens, reuse detection, session revocation, HttpOnly browser cookies, refresh-aware frontend API requests and device management in Settings.

Preserve these rules:
- Never return refresh-token values from API JSON or expose them to browser JavaScript.
- Store only SHA-256 hashes of refresh tokens.
- Keep refresh tokens single-use and revoke the session family on reuse.
- Bind access JWTs to a session ID and check session revocation on every protected API request.
- Require the exact configured browser Origin for cookie-based refresh/logout operations.
- Keep access tokens in memory only; do not add localStorage/sessionStorage persistence.
- Keep the fixed 30-day absolute session lifetime unless a separately reviewed product/security decision changes it.
- Native mobile clients need a separate secure-storage flow; do not return refresh tokens to web clients as a shortcut.
- Do not add real wallet custody, fiat payments, cash-outs, token issuance or live trading to this identity milestone.
