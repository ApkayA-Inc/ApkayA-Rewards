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