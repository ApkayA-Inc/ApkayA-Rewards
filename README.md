# ApkayA Rewards

**A multi-currency rewards, cloud-mining services and fantasy RPG ecosystem.**

This repository contains the initial public product foundation for ApkayA: product documentation and a responsive web experience concept. It is not a live financial product and does not currently process payments, hold customer funds, mine cryptocurrency, issue tokens, or award redeemable balances.

## Product direction

- **Rewards:** opt-in advertising, offers, missions, referrals and loyalty.
- **Wallet:** fiat, e-wallet and crypto account views, designed around a double-entry ledger before any real-value activity is enabled.
- **Mining:** a clearly separated virtual simulation/rewards experience and a future, independently verified real cloud-mining service.
- **ApkayA Coin (APKYA):** proposed hybrid utility/reward token; issuance, rights, networks, custody, transferability and legal classification remain subject to feasibility and jurisdictional review.
- **Gaming:** polished 2D/2.5D fantasy RPG with character collection, summoning, star ranks, equipment, enhancement, PvE, PvP, guilds and optional later NFT support.
- **Admin:** configuration-first control plane for country-specific payment providers, currencies, networks, ad networks, reward rules, game content and feature flags.

## Repository map

- `apps/web/` — responsive React/Vite product website and UI prototype.
- `docs/PRODUCT_SPEC.md` — partner/investor product scope and principles.
- `docs/ARCHITECTURE.md` — proposed system architecture and service boundaries.
- `docs/DATA_MODEL.md` — initial relational data model and ledger invariants.
- `docs/SECURITY_COMPLIANCE.md` — security controls and launch gates.
- `docs/ADMIN_CONFIGURATION.md` — dynamic provider and catalog configuration model.
- `docs/ROADMAP.md` — phased delivery plan.

## Run the web concept

```bash
npm install
npm run dev
```

To build the web app, run `npm run build` from the repository root. The app source lives in `apps/web/`.

The prototype uses sample display data only. Never interpret the sample balances, mining output, token prices, rewards or player stats as real account data.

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