# ApkayA — Product Specification

## Vision
Build a trusted rewards and entertainment ecosystem that connects opt-in advertising, loyalty missions, multi-currency wallet experiences, transparently described mining services and a collectible fantasy RPG. The experience must feel like one coherent brand while keeping financial, advertising, mining and game economies operationally separated.

## Product pillars
1. **Rewards hub:** daily check-ins, missions, offer walls, referral campaigns, loyalty tiers, seasonal events and reward history. Reward campaigns are configurable, rate-limited and subject to advertiser/network terms.
2. **Multi-currency wallet:** account views for fiat, e-wallet rails and crypto assets. The first release is display/sandbox only. Real deposits, withdrawals, custody, swaps and transfers require licensed/approved partners, reconciled ledger controls and country-specific availability.
3. **Mining experiences:** a virtual mining progression experience with clearly labelled simulated output; separately, a future real cloud-mining marketplace only where the operator can evidence capacity, contracts, fees, payout methodology and independent verification. Never imply that simulated rewards are mined crypto.
4. **ApkayA Coin (APKYA):** proposed hybrid reward/utility token. Define utility, supply, allocation, vesting, governance, transferability, supported chain, bridge policy and redemption only after legal and economic review. Avoid guaranteed returns, price promises or investment language.
5. **Fantasy RPG:** 2D/2.5D mobile-first game with heroes, rarity, summon banners, star ranks, levels, gear, weapons, accessories, enhancement materials, PvE campaigns, PvP arena, guilds, leaderboards, events and optional NFT interoperability at a later stage.
6. **Admin control plane:** manage provider catalogues, country rules, currency/network metadata, ad placements, reward schedules, game content, feature flags, fees, limits, localization, support and audit trails without redeploying the frontend for routine configuration changes.

## RPG progression design
- Characters have class, element, rarity, base stats, level, XP, star rank and skill slots.
- Star advancement consumes a defined duplicate/material recipe. Higher rarity advancement must use an explicitly configured eligible duplicate or universal substitute; never silently consume a user's unique asset.
- Gear has slot, rarity, level, star rank, sub-stats and enhancement level. Enhancement uses bound materials and displays success odds and failure outcomes before confirmation.
- Summoning uses published pool odds, banner duration, pity rules, duplicate conversion and regional age/monetization controls.
- PvE includes story chapters, boss encounters, daily dungeons, tower challenges and co-op-ready encounter design.
- PvP starts asynchronous with rating bands, seasonal resets, matchmaking protections and server-authoritative battle resolution. No client-authoritative rewards or stats.
- Guilds support membership roles, contribution quests, cooperative bosses and moderation.
- NFT export/import is a later opt-in feature, never required to play. Avoid pay-to-win transfer of competitive advantage; define custody, fees, royalties, metadata permanence and recovery before launch.

## Admin-managed catalogues
All payment gateways, countries, currencies, chains, tokens, ad networks, placements, game banners, loot tables, item definitions and reward rules are versioned records with status, effective dates and approval workflow. Frontends consume public, non-secret configuration. Credentials stay server-side in a secrets manager and are never exposed through admin API responses.

## Experience and visual direction
- Brand: premium celestial-tech fantasy; deep midnight navy, electric cyan, violet, warm gold and restrained luminous accents.
- ApkayA mark: geometric golden A/peak symbol with a distinct coin medallion. Preserve the supplied circuit-inspired coin direction but simplify it for legibility at app-icon size.
- Product surfaces: clean responsive web dashboard, mobile bottom navigation, high-contrast wallet and reward cards, rich fantasy character art and restrained motion.
- Accessibility: WCAG 2.2 AA target, keyboard navigation, reduced-motion support, semantic controls and readable contrast.
- Keep the game UI visually expressive while wallet and financial flows remain calm, clear and low-friction.

## Platforms
Responsive public website and authenticated web app, plus iOS and Android applications. Share domain services and design tokens; use platform-native navigation and secure device storage where appropriate.

## Business model
Potential revenue streams include compliant ad inventory, sponsored missions, subscriptions/VIP benefits, cosmetic and game-content purchases, marketplace fees where lawful, and clearly priced mining-service fees where a real service exists. Revenue sharing and user rewards must be funded from verified revenue or disclosed reserves, not from promised token appreciation.

## MVP boundary
Launch the public site, registration/onboarding shell, rewards catalogue prototype, game collection/progression prototype, admin configuration prototype, audit-ready data model and non-custodial/sandbox wallet views. Do not enable deposits, withdrawals, token issuance, live mining contracts, wagering, real-value PvP or NFT minting in the first public MVP.

## Success measures
Activation and verified-user conversion; 30-day retention; mission completion; ad fill and advertiser quality; reward liability versus funded revenue; support resolution; payment reconciliation rate; fraud loss; game session depth; PvP fairness; crash-free sessions; security findings and regulatory readiness.