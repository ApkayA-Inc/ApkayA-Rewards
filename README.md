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

## The Horizon That Drowned — Original Anime, Novel and RPG Universe

The repository also contains the creative bible for **The Horizon That Drowned**, an original long-form animated adventure and connected online RPG universe. This documentation is maintained separately from the existing ApkayA product implementation.

- [Open The Horizon That Drowned Universe Bible](docs/shatterglass-horizon/SUMMARY.md)
- [Franchise Overview](docs/shatterglass-horizon/franchise-overview.md)
- [Novel Series and Book Publication Blueprint](docs/shatterglass-horizon/novel-series-blueprint.md)
- [World Atlas: Seven Sectors and the Outer Rim](docs/shatterglass-horizon/world-atlas.md)
- [Expanded 1,800+ Episode Roadmap](docs/shatterglass-horizon/episode-roadmap.md)
- [Mysteries, Revelations and Long-Range Payoffs](docs/shatterglass-horizon/mysteries-and-revelations.md)
- [World, History and Power System](docs/shatterglass-horizon/volume-1-world.md)
- [Character Encyclopedia and Origin Flashbacks](docs/shatterglass-horizon/volume-2-characters.md)
- [Story Architecture and 1,800+ Episode Roadmap](docs/shatterglass-horizon/volume-3-story-architecture.md)
- [RPG and Cross-Media Franchise Plan](docs/shatterglass-horizon/volume-4-rpg-and-franchise.md)
- [Episode Script and Storyboard Template](docs/shatterglass-horizon/episode-script-template.md)
- [Canon-Lock Writing Brief](docs/shatterglass-horizon/canon-lock-prompt.md)
- [Canon and Continuity Reference](docs/shatterglass-horizon/canon-reference.md)

The story bible covers the Inner Basin, Eight-Hundred-Year Flood, Shelf Barrier, Outer Rim, Pneuma, Shard-Cores, Crown-Pressure, the Salt-Line Vanguard, Old Era Legends, High Generals, Continental Warlords and Five Outer Calamities. Its RPG companion plan covers character collection, star-rank progression, equipment enhancement, PvE, PvP, guilds, optional APKYA utility and later NFT interoperability.

The series and game are creative/product plans, not claims of a completed production or launched token/NFT service. Any real-value feature remains subject to the legal, security, provider and release gates documented above.
