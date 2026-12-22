# Mobile and Game Technical Implementation Plan

**Status:** Future workstream. Current repository contains a web prototype, not a shipped mobile application or game runtime.

## 1. Platform strategy

- Complete the responsive web product and stable backend contracts first.
- Mobile clients consume the same domain APIs; business rules must not be duplicated in mobile apps.
- Choose React Native, native iOS/Android or a game engine only after a small technical spike evaluates team skills, performance, accessibility, secure storage, push notifications, offline behavior and store policies.
- Keep public website, account dashboard and game runtime as distinct presentation surfaces where needed, sharing identity and backend services.

## 2. Mobile foundations

Required:
- Secure sign-in, session refresh and revocation.
- Platform secure storage for refresh credentials; never store provider secrets or signing keys.
- Deep-link allowlist and verified app links.
- Push token registration and revocation.
- Permission prompts only when needed and with clear purpose.
- Offline-safe read-only states; never queue financial actions without explicit idempotent server support.
- Crash reporting with PII/secret scrubbing.
- Accessibility, localization, reduced motion and device-size testing.
- App signing, release tracks, store metadata, privacy labels and review evidence.

## 3. Game architecture

Game state must be server-authoritative:
- Character catalogue and versioned balance data.
- Player collection and ownership.
- Inventory, item binding and consumption.
- Progression, XP, levels, star rank and skills.
- Enhancement recipes and disclosed outcomes.
- Summon banners with published odds and versioned pity rules.
- PvE stage definitions and server-validated outcomes.
- PvP matchmaking, battle snapshots and anti-cheat validation.
- Guild roles, contributions, moderation and event schedules.
- Audit trail for all valuable inventory/economy changes.

The client renders and requests actions; it never decides ownership, reward grants, random outcomes, prices or final competitive results.

## 4. Game content pipeline

Store content in validated, versioned data files or an admin-managed CMS:
1. Draft character/stage/item content.
2. Validate schema, IDs, references, art dimensions and balance ranges.
3. Run economy simulation and regression tests.
4. Review narrative, localization, age rating and monetization disclosures.
5. Approve and schedule a content version.
6. Publish atomically; preserve the version used for historical battles and transactions.
7. Monitor metrics and rollback content configuration if needed.

## 5. Economy separation

Maintain separate ledgers or state domains for:
- Non-transferable gameplay soft currency.
- Premium game currency (if later approved).
- Reward points.
- Fiat and crypto assets.
- Simulated mining progression.
- Any future token balance.

Do not use a speculative token price to balance core game progression. Core game should remain playable without token appreciation or NFT ownership.

## 6. Monetization and fairness

Before paid summons, loot boxes or chance-based purchases:
- Obtain jurisdiction-specific legal review and app-store policy approval.
- Publish odds, pity rules, duplicate conversion and all failure outcomes.
- Add age controls, spending limits and parental controls where required.
- Keep receipts, refunds, chargebacks and entitlements server-verified.
- Ensure gameplay progression is not dependent on unbounded spending.
- Do not launch real-money PvP, wagering or prize pools without separate approval.

## 7. Game acceptance tests

- Client cannot fabricate inventory or currency.
- Duplicate request cannot consume items twice.
- Concurrent enhancement cannot overspend materials.
- Summon result is generated and recorded server-side against a versioned odds table.
- Historical transactions retain the odds/recipe version used.
- PvP result is validated against server snapshot and anti-cheat rules.
- Season/content rollback does not rewrite past results.
- User can access and delete/export personal data according to approved policy.
