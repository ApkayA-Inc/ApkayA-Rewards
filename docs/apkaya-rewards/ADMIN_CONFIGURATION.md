# Admin Configuration and Provider Management

## Objective
Allow approved operators to add or update payment gateways, country availability, currencies, blockchain networks, tokens, ad networks, reward rules and game content centrally, with safe propagation to web and mobile clients.

## Configuration domains
- Countries and compliance profiles: launch status, required checks, locale, tax/display settings and allowed features.
- Payment provider registry: adapter type, capabilities, supported countries/currencies/methods, limits, fee schedule and operational status.
- Credential references: secret-manager key reference, environment, owner, rotation date and last validation status. Never return secret values to the UI.
- Asset/network registry: ticker, name, decimals, chain ID, contract address, explorer URL, confirmation count, deposit/withdraw status and risk state.
- Advertising: provider, placement, formats, callback validation, caps, country restrictions and campaign budgets.
- Rewards: earning rules, daily/weekly caps, funding source, eligibility, expiry, review rules and published terms version.
- Game content: characters, rarities, stats, items, summon banners, odds, pity rules, recipes, PvE stages, PvP seasons and event schedules.
- Global controls: feature flags, maintenance windows, min/max limits, fee versions and kill switches.

## Change workflow
1. Admin drafts a versioned change.
2. Schema validation and policy checks run automatically.
3. High-risk changes require a second authorized approver.
4. Staging preview and provider health checks complete.
5. Approved version is published atomically with an effective timestamp.
6. Clients fetch a public configuration snapshot with version/ETag; secret fields are excluded.
7. Monitoring verifies adoption and errors; rollback restores the prior version.

## Roles
- Platform owner: manage role assignments and platform-wide settings.
- Finance operator: review settlements, fees, refunds and reconciliation; cannot approve own payouts.
- Compliance operator: country rules, KYC status workflows and restricted-feature flags.
- Provider operator: configure provider metadata and trigger credential validation; cannot view raw secrets.
- Game operator: content, banners, reward recipes and seasons; cannot edit ledger postings.
- Support agent: read limited user status and open cases; no financial mutation.
- Auditor: read-only access to immutable audit and reconciliation evidence.

## Frontend propagation
Expose only a signed/public-safe config endpoint. Clients render enabled methods and assets from server configuration and hide unavailable options. The backend remains authoritative: a client showing a payment option never means the transaction is approved. Config cache invalidation must be versioned and bounded.

## Credential handling
Store credentials in AWS Secrets Manager, GCP Secret Manager, Vault or equivalent. Database records contain only secret references and metadata. Validate credentials server-to-server, mask all returned values, log actor/reason and rotate on schedule or incident.

## Provider onboarding checklist
Commercial approval, permitted use case, country/merchant eligibility, API docs, webhook signature method, sandbox test, idempotency behavior, settlement timing, refund/dispute flow, payout restrictions, reconciliation format, SLA, support escalation, data processing terms and production go-live sign-off.

## Implemented configuration-control foundation

The current NestJS implementation adds a versioned configuration registry and public-safe snapshot endpoint.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/v1/admin/config` | Published configuration and recent versions |
| POST | `/api/v1/admin/config/drafts` | Validate and create a versioned draft |
| POST | `/api/v1/admin/config/:version/approve` | Independently approve a draft |
| POST | `/api/v1/admin/config/:version/publish` | Atomically publish an approved version |
| POST | `/api/v1/admin/config/:version/reject` | Reject a draft with a reason |
| GET | `/api/v1/config/public` | Public-safe, cache-bounded configuration snapshot |

The configuration schema currently covers countries, currencies, blockchain-network catalogue entries, payment-provider sandbox metadata, ad-provider sandbox metadata and feature flags. Strict Zod validation rejects unknown fields, duplicate codes, invalid cross-references and unapproved country enablement. An enabled country requires a compliance evidence reference.

Provider credential fields accept only secret-manager references; raw credentials are rejected by the strict schema. The public endpoint strips all credential references. The database stores versioned JSON configuration, not provider secret values.

## Approval and publication policy

- ADMIN and SUPER_ADMIN may create drafts.
- Only SUPER_ADMIN may approve, reject or publish.
- The draft creator cannot approve or reject their own draft.
- The publisher must be the recorded independent approver and cannot be the draft creator.
- Every state transition requires a 5–500 character reason and is recorded in AdminAuditLog.
- Publishing verifies the draft's base version and atomically supersedes the previous published version.
- A PostgreSQL partial unique index permits only one PUBLISHED configuration version.
- Concurrent version/publication conflicts return a conflict response rather than silently overwriting newer configuration.

## Safe release defaults

The initial fallback snapshot contains USD and PHP as enabled display currencies, but no enabled launch countries, payment providers, ad providers or blockchain networks. Payments, deposits, withdrawals, real mining, token transfers, live trading and rewarded ads are schema-blocked in this release. Paper trading and virtual mining remain simulation-only. These flags do not themselves implement or authorize a provider integration.

The Admin dashboard now provides structured create, edit and remove editors for currencies, countries, blockchain networks, payment-provider sandbox metadata and advertising-provider sandbox metadata. Currency and country codes are immutable after creation. The UI prevents removing currencies/countries that remain referenced by other catalogue entries. New countries and networks start disabled. Country launch activation remains locked until both the compliance approval marker and an evidence reference of at least eight characters are present. Provider modes are limited to DISABLED or SANDBOX, and credential fields accept secret-manager reference URIs only; raw keys and secrets must never be entered. Provider country/currency selections are checked against the existing registries before creation.

Feature flags remain in the advanced JSON editor. The API schema remains authoritative and validates all cross-references, credential-reference formats and release gates when a draft is submitted. Structured controls are paused if the advanced JSON is malformed or has an incomplete country/currency shape. This is an operator-facing editor, not a replacement for server-side validation or legal/provider approval. Credential resolution, provider adapters, staged rollout, signed snapshots, automatic rollback and external audit export remain follow-up work.
