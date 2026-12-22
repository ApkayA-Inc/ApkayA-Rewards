# ApkayA Rewards

**A multi-currency rewards, cloud-mining services and fantasy RPG ecosystem.**

This repository contains the product foundation for ApkayA Rewards: product specifications, architecture and a responsive web experience concept. It is not a live financial product and does not currently process payments, hold customer funds, mine cryptocurrency, issue tokens, or award redeemable balances.

## Product direction

- **Rewards:** opt-in advertising, offers, missions, referrals and loyalty.
- **Wallet:** fiat, e-wallet and crypto account views, designed around a double-entry ledger before any real-value activity is enabled.
- **Mining:** a clearly separated virtual simulation/rewards experience and a future, independently verified real cloud-mining service.
- **ApkayA Coin (APKYA):** proposed hybrid utility/reward token; issuance, rights, networks, custody, transferability and legal classification remain subject to feasibility and jurisdictional review.
- **Gaming:** polished 2D/2.5D fantasy RPG with character collection, summoning, star ranks, equipment, enhancement, PvE, PvP, guilds and optional later NFT support.
- **Admin:** configuration-first control plane for country-specific payment providers, currencies, networks, ad networks, reward rules, game content and feature flags.

## Repository structure

- `apps/web/` — responsive React/Vite product website and UI prototype.
- `docs/apkaya-rewards/` — primary ApkayA Rewards product documentation.
- `docs/b-unbound-beyond-the-known-world/` — separate creative universe reference: **B:UNBOUND — Beyond the Known World**.
- `gitbook-docs.yaml` — GitBook site configuration and space-to-directory mappings.

## Documentation

### ApkayA Rewards — primary project

Start with the [ApkayA Rewards documentation home](docs/apkaya-rewards/README.md). New developers and AI coding agents should begin with the [AI Developer Handoff](docs/apkaya-rewards/AI_DEVELOPER_HANDOFF.md), then follow the [Repository Audit](docs/apkaya-rewards/REPOSITORY_AUDIT.md), [Delivery Master Plan](docs/apkaya-rewards/DELIVERY_MASTER_PLAN.md), and [MVP Acceptance Criteria](docs/apkaya-rewards/MVP_SCOPE_AND_ACCEPTANCE.md). The current execution plan is documented; the app itself remains a prototype.

Existing product references:

- [Product specification](docs/apkaya-rewards/PRODUCT_SPEC.md)
- [Technical architecture](docs/apkaya-rewards/ARCHITECTURE.md)
- [Data model](docs/apkaya-rewards/DATA_MODEL.md)
- [Admin configuration](docs/apkaya-rewards/ADMIN_CONFIGURATION.md)
- [Security and compliance](docs/apkaya-rewards/SECURITY_COMPLIANCE.md)
- [Design system](docs/apkaya-rewards/DESIGN_SYSTEM.md)
- [Product decisions](docs/apkaya-rewards/PRODUCT_DECISIONS.md)
- [Roadmap](docs/apkaya-rewards/ROADMAP.md)

### B:UNBOUND — Beyond the Known World

*An untold world. An endless horizon. A truth buried beneath the sea.*

The original anime, novel and RPG universe reference is maintained as a separate creative project. Begin with the [B:UNBOUND universe guide](docs/b-unbound-beyond-the-known-world/README.md) and its [table of contents](docs/b-unbound-beyond-the-known-world/SUMMARY.md).

## Run the web concept

```bash
npm install
npm run dev
```

To build the web app, run `npm run build` from the repository root. The app source lives in `apps/web/`.

The prototype uses sample display data only. Never interpret sample balances, mining output, token prices, rewards or player stats as real account data.

## Non-negotiable launch gates

1. Legal review for every launch country and each regulated activity.
2. Written confirmation of payment-provider approval and permitted business use.
3. Independent verification of any real mining provider, hardware, contracts, pool payouts and economics.
4. Audited ledger, reconciliation, custody model and withdrawal controls.
5. Smart-contract review and token legal/economic approval before any token sale or transferability.
6. Independent application, infrastructure and smart-contract security testing.
7. Ad-network policy approval; no incentivized ad activity unless the network expressly permits it.
8. Published terms, privacy notice, risk disclosures, support and incident-response procedures.

**No security design can promise immunity from exploits.** The project must use defense in depth, external testing, monitoring, incident response and controlled release gates.
