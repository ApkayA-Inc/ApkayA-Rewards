# Proposed Technical Architecture

## Design principles
API-first, configuration-driven, least-privilege, auditable, idempotent and modular. Separate the game economy from money movement. Treat all balances and reward grants as server-authoritative. Use a modular monolith initially with clear bounded contexts; split high-volume services only when measured scale justifies it.

## Suggested stack
- Web: React + TypeScript + Vite initially; design tokens shared with a React Native mobile client.
- API: TypeScript (NestJS/Fastify) or equivalent typed service framework; OpenAPI contracts.
- Data: PostgreSQL for transactional records; Redis for cache, rate limits and ephemeral sessions; object storage for media; queue/broker for asynchronous events.
- Infrastructure: managed container platform, managed PostgreSQL, KMS/secrets manager, WAF/CDN, centralized logs/metrics/traces and immutable backups.
- Game: Unity or Godot client for a richer 2D/2.5D game; server-authoritative game APIs and deterministic/validated combat outcomes.
- Blockchain: chain adapters behind an interface; use a vetted custody/signing provider or non-custodial wallet model. No private keys in app code or database.

## Bounded contexts
1. Identity & access — registration, MFA/passkeys, sessions, device trust, roles, KYC status references.
2. User profile & consent — preferences, country, language, privacy and advertising consent.
3. Rewards & campaigns — mission eligibility, ad callbacks, attribution, caps, fraud review and reward approvals.
4. Ledger & wallet — accounts, journal entries, holds, reversals, deposits, withdrawals, reconciliation and statements.
5. Payments — provider adapters, checkout intents, signed webhooks, refunds, payout requests and settlement matching.
6. Asset registry — currency, token, network, decimals, contract address, confirmations and availability by country.
7. Mining — provider contracts, capacity evidence, customer allocations, metering, fees and payout reconciliation. Simulated mining is a separate product mode and database namespace.
8. Game services — catalogue, inventory, summoning, progression, enhancement, battle sessions, seasons, guilds and moderation.
9. NFT integration — optional metadata and chain adapter; disabled by default.
10. Admin & configuration — versioned config, approval workflow, secret references, change logs and feature flags.
11. Notifications & support — email/push/in-app messaging, tickets, dispute and incident workflows.

## Request and event flow
Client -> CDN/WAF -> API gateway -> domain modules -> PostgreSQL. Long-running operations publish events to a queue; workers process provider webhooks, ad callbacks, payout checks, reconciliation and notifications. Every external event is signature-verified, deduplicated and persisted before business processing.

## Provider adapter contract
Each provider adapter implements capabilities, country coverage, supported currencies, payment methods, webhook verification, idempotent create/confirm/refund/payout operations, status mapping, health state and reconciliation export. Frontend options are generated from approved public configuration, not hardcoded provider names.

## API modules (illustrative)
- `/v1/auth/*`, `/v1/me`, `/v1/consents`
- `/v1/catalog/assets`, `/v1/catalog/networks`, `/v1/catalog/payment-methods`
- `/v1/wallets`, `/v1/wallets/{id}/transactions`, `/v1/deposit-intents`, `/v1/withdrawal-requests`
- `/v1/rewards/campaigns`, `/v1/rewards/claims`, `/v1/ads/callbacks/{provider}`
- `/v1/mining/plans`, `/v1/mining/allocations`, `/v1/mining/telemetry`
- `/v1/game/characters`, `/v1/game/inventory`, `/v1/game/summons`, `/v1/game/battles`, `/v1/game/guilds`
- `/v1/admin/providers`, `/v1/admin/assets`, `/v1/admin/campaigns`, `/v1/admin/game-content`, `/v1/admin/config-versions`
- `/v1/webhooks/{provider}`

## API standards
Use versioned JSON APIs, OpenAPI, strict schemas, pagination, request IDs, structured errors, idempotency keys for all money-affecting requests, optimistic concurrency on mutable admin config and explicit rate limits. Webhooks must be asynchronous, replay-safe and observable.