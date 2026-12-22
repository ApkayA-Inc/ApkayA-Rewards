# ApkayA Rewards — Backend and API Implementation Plan

**Status:** Proposed implementation blueprint.  
**Current state:** No backend or database implementation was present in the audited repository. This document proposes the first implementation; it is not a description of deployed services.

## 1. Architecture recommendation

Start with a **modular monolith** rather than microservices. It reduces operational overhead while preserving bounded contexts and clean module boundaries.

Suggested initial stack, subject to team approval:
- API: NestJS + TypeScript.
- Database: PostgreSQL.
- ORM/migrations: Prisma or TypeORM; choose one and standardize.
- Cache/rate limiting/short-lived coordination: Redis when justified.
- Background jobs: durable queue (e.g. BullMQ with Redis) for asynchronous callbacks, notifications and reconciliation.
- API contract: OpenAPI generated from validated DTOs.
- Web: existing React + TypeScript + Vite client.
- Object storage: private bucket for user uploads and media, with signed access.
- Secrets: managed secrets service and KMS-backed encryption.
- Deployment: managed container runtime and managed PostgreSQL; select provider after cost, region, compliance and operational review.

Do not introduce Kubernetes, microservices or blockchain infrastructure solely for appearance. Add complexity only when an actual requirement justifies it.

## 2. Proposed repository evolution

```text
apps/
  web/                 # existing React/Vite app
  api/                 # NestJS API
  admin/               # optional separate admin frontend; can begin as protected area
  mobile/              # later mobile client
packages/
  contracts/           # shared API schemas/types
  ui/                  # reusable design system components
  config/               # lint/tsconfig/tooling
  game-content/         # validated content schemas and fixtures
docs/
  apkaya-rewards/
```

Keep the first implementation small. Do not create empty packages before their first use.

## 3. Backend modules

1. **AuthModule:** registration, verification, login, logout, refresh/session rotation, recovery, MFA and device/session revocation.
2. **UsersModule:** profile, preferences, consent and account status.
3. **AccessModule:** RBAC/ABAC policies and admin role assignment.
4. **ConfigModule:** public-safe configuration snapshots, versioning and feature flags.
5. **RewardsModule:** campaigns, missions, eligibility, progress, claims, expiry and reward history.
6. **WalletModule:** ledger accounts, journals, holds, statements and asset metadata. No direct balance mutation endpoint.
7. **PaymentsModule:** provider adapters, intents, webhooks, refunds, payouts and reconciliation; disabled until approved.
8. **MiningModule:** simulation isolated from real provider allocations, telemetry and payouts.
9. **GameModule:** player profile, collection, inventory and progression foundation.
10. **AdminModule:** user operations, content/config workflows, approvals and audit.
11. **NotificationsModule:** email, push and in-app notifications.
12. **AuditModule:** security and administrative audit records.

## 4. API contract principles

- Prefix routes with `/api/v1` or `/v1` consistently.
- Use JSON schemas/DTO validation on every write.
- Return stable error codes and request/correlation IDs.
- Paginate collections; never return unbounded histories.
- Apply object-level authorization to every user-owned resource.
- Use idempotency keys for claims, transfers, payment intents and other state changes.
- Use optimistic concurrency/version fields for mutable inventory and admin configuration.
- Never trust client-supplied balances, prices, rewards, odds, game results or role claims.
- Publish OpenAPI and keep frontend calls generated or typed against it.

### Initial route map

| Domain | Example routes |
|---|---|
| Health | `GET /v1/health`, `GET /v1/ready` |
| Identity | `POST /v1/auth/register`, `POST /v1/auth/login`, `POST /v1/auth/logout`, `POST /v1/auth/recovery` |
| User | `GET /v1/me`, `PATCH /v1/me/profile`, `GET /v1/me/sessions` |
| Config | `GET /v1/config/public` |
| Rewards | `GET /v1/rewards/campaigns`, `GET /v1/rewards/missions`, `POST /v1/rewards/claims`, `GET /v1/rewards/history` |
| Wallet | `GET /v1/wallets`, `GET /v1/wallets/{id}/transactions`, `GET /v1/wallets/{id}/statement` |
| Game | `GET /v1/game/profile`, `GET /v1/game/characters`, `GET /v1/game/collection` |
| Admin | `/v1/admin/users`, `/v1/admin/campaigns`, `/v1/admin/config-versions`, `/v1/admin/audit` |
| Webhooks | `POST /v1/webhooks/{provider}` |

These are proposed contracts, not existing endpoints. Payment, transfer, mining, summon and battle mutation routes are intentionally omitted from the first operational release until their controls are defined.

## 5. Ledger rules

- Use integer atomic units with an explicit asset/decimal definition.
- Every posted journal transaction balances per asset.
- Journal entries are immutable after posting.
- Reversals use new compensating entries; never rewrite history.
- Idempotency keys are unique within a defined operation scope.
- Pending, available, held, settled and reversed states are distinct.
- Available balance is derived from posted entries minus active holds.
- A client request can create an intent; only trusted server/provider events can settle it.
- Reconciliation exceptions block affected payouts/withdrawals.
- User-to-user transfers, when approved, are atomic paired journal postings with limits, fraud checks and a clear dispute process.

## 6. Webhook processing

1. Receive raw request with provider-specific signature verification.
2. Validate timestamp and replay window.
3. Persist an inbox record and unique provider event ID.
4. Return provider-appropriate acknowledgement only after durable receipt.
5. Process asynchronously and idempotently.
6. Reconcile event amount, currency, account and expected state.
7. Post ledger effects only after all checks pass.
8. Record outcome and alert on mismatch/failure.
9. Support safe retries and manual review.

## 7. Configuration and secret boundaries

Admin stores provider metadata and a secret reference only. Secret values stay in a secrets manager and server runtime. Public config exposes only fields needed to render supported options. Every configuration version has author, approver, reason, status, effective time and rollback reference.

## 8. Data and tenancy

Every user-owned record must include a user/account ownership relationship and be queried under the authenticated principal. Use database constraints for uniqueness, foreign keys and valid states. Define retention, deletion/anonymization and audit retention before collecting sensitive data.

## 9. Implementation order

Auth/profile → public config → rewards catalogue/progress/claims → admin and audit → wallet ledger and statement read models → sandbox provider adapters → game profile/collection → notifications → approved external integrations.

## 10. Required engineering artifacts

- Environment variable schema and `.env.example` containing placeholders only.
- Database schema and repeatable migrations.
- Seed fixtures that are visibly synthetic.
- OpenAPI specification.
- Module-level tests and integration tests.
- Architecture decision records for ORM, auth/session model, hosting, ledger and providers.
- Local development guide, staging deployment guide and rollback runbook.
