# Initial Data Model

Use PostgreSQL with UUID primary keys, UTC timestamps, explicit currency/asset identifiers and immutable financial journals. The outline below is logical, not a final migration.

## Identity
- `users(id, email, phone, password_hash, status, country_code, created_at, updated_at)`
- `user_profiles(user_id, display_name, locale, timezone, avatar_key)`
- `user_roles(user_id, role_id)`; `roles(id, name, permissions_json)`
- `user_consents(id, user_id, purpose, policy_version, granted, captured_at, source)`
- `identity_checks(id, user_id, provider, external_reference, status, reviewed_at)` — store provider references, not unnecessary identity document copies.

## Configurable catalogues
- `countries(code, name, enabled, default_currency, compliance_profile_id)`
- `assets(id, code, name, asset_type, decimals, display_precision, status)`
- `networks(id, code, name, chain_id, explorer_template, status)`
- `asset_networks(id, asset_id, network_id, contract_address, min_confirmations, deposit_enabled, withdrawal_enabled)`
- `payment_providers(id, code, display_name, adapter_key, status)`
- `provider_methods(id, provider_id, country_code, currency_code, method_code, limits_json, fee_rule_id, status)`
- `ad_providers(id, code, callback_verification_type, status)`; `ad_placements(id, provider_id, placement_key, reward_policy_id, status)`
- `config_versions(id, scope, version, config_json, status, effective_at, created_by, approved_by)`

## Financial ledger
- `ledger_accounts(id, owner_type, owner_id, asset_id, account_type, status)`
- `journal_transactions(id, reference_type, reference_id, idempotency_key, status, description, created_at, posted_at)`
- `journal_entries(id, transaction_id, ledger_account_id, direction, amount_atomic, asset_id, created_at)`
- `balance_holds(id, ledger_account_id, reference_id, amount_atomic, expires_at, status)`
- `provider_transactions(id, provider_id, external_id, event_type, status, amount_atomic, asset_id, raw_event_hash, received_at)`
- `reconciliations(id, provider_id, period_start, period_end, status, difference_report_uri, completed_at)`

Ledger invariants: journal transactions are immutable after posting; each transaction balances per asset; use integer atomic units, never floating point; reversals are new compensating transactions; idempotency keys are unique per operation scope; holds are not spendable; available balance is derived from posted entries less active holds; reconciliation exceptions block affected payouts.

## Rewards and mining
- `campaigns(id, name, country_rules, start_at, end_at, budget_asset_id, budget_atomic, status)`
- `missions(id, campaign_id, event_type, criteria_json, reward_rule_id, daily_cap, status)`
- `reward_claims(id, user_id, mission_id, external_event_id, status, risk_score, ledger_transaction_id, created_at)`
- `mining_products(id, mode, provider_id, contract_reference, asset_id, fee_schedule_id, disclosure_version, status)`
- `mining_allocations(id, user_id, product_id, capacity_units, start_at, end_at, status)`
- `mining_measurements(id, allocation_id, period_start, period_end, measured_units, source_hash, verified_at)`

## Game
- `game_characters(id, code, name, rarity, element, class, base_stats_json, skills_json, status)`
- `user_characters(id, user_id, character_id, level, xp, star_rank, locked, acquired_at)`
- `game_items(id, code, category, rarity, stats_json, enhancement_rules_json, status)`
- `user_inventory(id, user_id, item_id, quantity, bound, version)`
- `summon_banners(id, code, pool_json, odds_json, pity_rules_json, starts_at, ends_at, status)`
- `game_battles(id, mode, season_id, player_a, player_b, server_seed_hash, result_json, status, created_at)`
- `guilds(id, name, owner_user_id, settings_json, status)`; `guild_members(guild_id, user_id, role, joined_at)`

## Governance and operations
- `admin_audit_logs(id, actor_id, action, target_type, target_id, before_hash, after_hash, reason, created_at)`
- `approval_requests(id, config_version_id, requested_by, approved_by, status, decision_reason, created_at)`
- `webhook_inbox(id, provider_id, event_id, signature_valid, payload_hash, received_at, processed_at, status)`
- `security_events(id, user_id, event_type, severity, context_hash, created_at, resolved_at)`

Do not store provider secrets, signing keys, seed phrases, passwords in plaintext, raw card data or full webhook payloads longer than operationally necessary.