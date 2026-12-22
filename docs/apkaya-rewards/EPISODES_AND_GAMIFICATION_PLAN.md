# ApkayA Rewards — Episodes and Gamification Plan

**Status:** Future workstream; do not displace core platform delivery.  
**Start condition:** Release A is stable, user identity and admin content management work, APIs and analytics are reliable, and the product owner approves the game scope.  
**Important separation:** This is the ApkayA Rewards game/content workstream. B:UNBOUND remains a separate creative project and is not automatically the game's story universe.

## 1. Objective

Turn the Game Hub from a dashboard placeholder into a coherent, replayable game experience with episode-based progression, character collection and long-term engagement. Game progression must be server-authoritative and must not depend on a speculative token price or require NFTs.

## 2. Core game loop

1. Player enters the Game Hub and sees available episodes, missions and events.
2. Player selects an episode/stage and reviews requirements, recommended power and rewards.
3. Player forms a team from owned characters.
4. Server validates eligibility and starts a battle/session.
5. Battle outcome is resolved or validated by trusted server logic.
6. Player receives XP, progression unlocks and eligible rewards.
7. Player upgrades characters/equipment using defined recipes and returns to new content.

The loop must remain understandable without a wallet deposit or token purchase.

## 3. Episode and chapter structure

Recommended content hierarchy:
- **Season** — a major content release and limited-time event grouping.
- **Episode** — a narrative unit with a beginning, conflict and payoff.
- **Chapter** — a sequence of missions/stages within an episode.
- **Stage/Encounter** — a playable objective, battle, exploration or boss event.
- **Challenge modifiers** — optional replay conditions that change difficulty or strategy.

Each episode content package should include:
- Stable episode ID and version.
- Title, synopsis, art references and localization keys.
- Prerequisites and unlock conditions.
- Narrative beats and dialogue/cutscene references.
- Stage sequence, objectives and encounter definitions.
- Enemy definitions and balance version.
- Rewards, first-clear bonus and repeat-clear rules.
- Optional side objectives and achievement hooks.
- Accessibility and age-rating review.
- QA checklist and release/rollback metadata.

Episode content should be data-driven where practical, but complex scripted encounters may use versioned game logic. Do not put secrets or reward authority in downloadable client content.

## 4. Gamification systems

### Player identity and progression
- Player level, XP and progression milestones.
- Daily/weekly missions and long-term achievements.
- Streaks with transparent reset and recovery rules.
- Account-bound progression separate from financial wallet balances.
- Season progression with clear start/end and reward expiry.

### Character collection
- Character catalogue with class, element, rarity, base stats, skills and acquisition source.
- Owned-character inventory with unique IDs, level, XP, star rank, lock state and acquisition history.
- Duplicate handling and conversion rules disclosed before acquisition.
- Character growth should not invalidate earlier investments without clear respec/upgrade paths.

### Summoning/acquisition
- Configurable banners, pool composition, odds, duration, pity and guarantee rules.
- Show probabilities and all costs before confirmation.
- Prevent accidental multi-pulls and double submissions.
- Use server-generated results and immutable acquisition records.
- Include age, jurisdiction and platform policy review before any paid random acquisition.
- Free earned acquisition can be tested before monetized acquisition.
- No paid summon launch until legal review of loot-box/gacha requirements is complete.

### Star advancement and enhancement
- Explicit recipe listing eligible duplicates/materials.
- Lock/favourite protections for unique or equipped items.
- Preview exactly what will be consumed and what changes.
- Server validates ownership, recipe version and inventory at commit time.
- Enhancement success odds and failure outcomes must be visible before confirmation.
- No silent consumption of unique characters, NFTs or paid items.

### Equipment and inventory
- Defined equipment slots, rarity, level, star rank, sub-stats and enhancement rules.
- Item binding and transfer policy.
- Inventory capacity, stacking, expiry and recovery rules.
- Full acquisition/consumption history for valuable items.

### PvE
- Story encounters, bosses, daily dungeons, towers and rotating challenges.
- Difficulty and rewards configured by version.
- Server validates completion and reward eligibility.
- Anti-replay, anti-tamper and telemetry for impossible completion patterns.

### PvP
- Begin with asynchronous PvP only.
- Server-authoritative team snapshots and battle outcomes.
- Rating bands, seasonal resets, matchmaking protections and anti-smurf controls.
- No real-value prizes in the first PvP release.
- Replays or battle logs sufficient for dispute review.
- Guild wars and tournaments only after moderation and anti-cheat maturity.

### Guilds and social features
- Guild membership, owner/officer/member roles, contribution quests and cooperative bosses.
- Reporting, blocking, moderation, rate limits and audit tools before chat.
- No open chat until abuse response and moderation staffing are ready.

### Events and retention
- Daily/weekly objectives, login calendars, seasonal tracks and limited-time events.
- Clear timezone, expiry, reset and missed-day rules.
- Avoid coercive streak design and misleading countdowns.
- Reward budgets and item issuance must be capped and auditable.

## 5. APKYA and economy boundaries

The user has previously described APKYA as a hybrid reward/utility token and wants it to be usable in the game for packs, rare characters, items and materials. This is a product intention, not permission to issue or sell a token before legal/economic approval.

Design in layers:
1. **Gameplay progression:** XP, levels, free materials and non-transferable test inventory.
2. **Reward points:** campaign-funded points with explicit source, cap, expiry and redemption status.
3. **Premium game currency:** only after pricing, refund, consumer and app-store rules are defined.
4. **APKYA token utility:** only after token classification, chain, custody, supply, redemption, transferability and legal approval are resolved.

Do not conflate points, premium currency, fiat balances and crypto tokens. They require separate ledgers/asset types and disclosures. No guaranteed value, yield, profit or token appreciation claims. Game balance must not rely on token price appreciation.

## 6. NFTs

NFTs are optional future interoperability, not required for ownership or gameplay. Before implementation define:
- Whether NFTs represent cosmetic collectibles or gameplay assets.
- Custody and wallet recovery model.
- Chain, fees, metadata hosting and permanence.
- Transfers, royalties, marketplace rules and fraud handling.
- How off-chain inventory and on-chain ownership reconcile.
- What happens if a chain, marketplace or wallet provider fails.

No NFT minting or transfer in early gamification releases.

## 7. Game services and data ownership

Recommended bounded contexts:
- Game catalogue/content versions.
- Player profile and progression.
- Character and item inventory.
- Summon/acquisition service.
- Enhancement/recipe service.
- Episode/stage progression.
- Battle session and result validation.
- Event/achievement service.
- Guild and moderation service.
- Economy/reward issuance adapter.

The game service may request a reward grant from the rewards/ledger boundary; it must not directly edit wallet balances. Every item, character, currency or reward grant/consumption needs an idempotent, auditable transaction record.

## 8. Release sequence

1. **Game foundation:** collection, character details, owned inventory and progression profile.
2. **Episode MVP:** one small, complete season/episode arc with a limited number of stages, rewards and replay rules. Validate fun and retention before building a large content catalogue.
3. **PvE progression:** boss encounters, daily challenges and difficulty tuning.
4. **Character growth:** levels, XP, equipment and star enhancement with safe inventory handling.
5. **Acquisition:** free earnable acquisition and test banners; paid/random acquisition only after review.
6. **Events and guilds:** seasonal activities, contribution quests and moderation.
7. **Asynchronous PvP:** only after authoritative battle resolution, anti-cheat and fairness.
8. **APKYA utility and optional NFTs:** independent approval gates.

## 9. Episode production pipeline

Each content release passes:
- Narrative brief and continuity review.
- Gameplay objective and mechanic design.
- Encounter and reward design.
- Art/audio/localization production.
- Content schema validation.
- Difficulty and economy simulation.
- Accessibility and age-rating review.
- QA on supported devices.
- Admin staging preview.
- Scheduled publish with rollback version.
- Post-release telemetry and balance review.

## 10. Success metrics

Episode start/completion, stage drop-off, replay rate, time-to-progression, character usage diversity, upgrade choice diversity, event participation, retention, fairness, support reports, reward issuance errors and economy inflation. Do not optimize solely for spend or session time.

## 11. Guardrails

- Do not pay users to watch ads unless the ad network explicitly permits incentivized activity.
- Do not sell power that invalidates competitive fairness.
- Do not make paid random outcomes opaque.
- Do not let the client decide battle results, inventory ownership or rewards.
- Do not make token ownership mandatory to play.
- Do not promise financial returns or token price growth.
- Do not mix B:UNBOUND canon into ApkayA game episodes without an explicit product/IP decision.
