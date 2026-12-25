# Trading Integration and Paper-Trading Plan

**Status:** A constrained synthetic paper-trading simulator is implemented on the feature branch for development review. User-connected exchange accounts and live execution remain future capabilities requiring separate legal, provider, security and risk approval. This document does not authorize ApkayA to provide brokerage, investment management, portfolio management, exchange, custody or investment advice.

## Product boundary

Keep these functions separate:
1. Public market data and charts.
2. Internal paper-trading simulator with virtual balances.
3. User-connected exchange accounts (if legally permitted and supported).
4. Platform-controlled execution or pooled/customer-fund trading (not approved; do not implement without specialist legal review, regulatory permissions and a licensed partner).

Do not treat exchange API access as authorization to manage money for customers. Do not promise profitable trades, fixed returns or capital protection.

## Initial free development route

### Binance Spot Testnet

- Use the Spot Test Network only for simulated order placement and lifecycle tests.
- Register/login to the test network and create test API credentials there, not on a live exchange account.
- Testnet provides virtual assets that cannot be transferred into or out of the test network.
- Supported endpoints include market data, account and trading endpoints; the Spot Test Network does not support the `/sapi` endpoints.
- Test API keys must never be reused in production.
- This testnet is a technical test facility, not a live brokerage integration or a statement about availability/authorization in the Philippines.

Official references:
- https://developers.binance.me/en/docs/products/spot/testnet/general-info
- https://developers.binance.me/en/docs/products/spot/testnet/rest-api
- https://www.binance.com/en-PH/binance-api

### Market data alternatives

- Binance public market-data endpoints can be evaluated without trading permissions; review exchange terms and rate limits.
- Kraken public market-data endpoints do not require private account API keys; private account/trading endpoints do. Kraken documents rate limits separately for public, private and trading endpoints.
- Alpaca's Basic plan provides free access to limited market data for supported products/markets; its equity feed coverage is limited to IEX. Confirm country/account eligibility and instrument availability before choosing it.
- Alchemy is blockchain RPC, not an exchange trading API. Do not describe it as a trading provider.

References:
- https://docs.kraken.com/exchange/guides/overview
- https://support.kraken.com/articles/206548367-what-are-the-api-rate-limits-
- https://support.kraken.com/articles/how-to-create-an-api-key-on-kraken-pro
- https://docs.alpaca.markets/us/docs/about-market-data-api

## API credential policy

For any exchange integration:
- Separate read-only market-data credentials from private account and trade credentials.
- Prefer public endpoints where possible; no key is needed for many public market-data endpoints.
- For user-connected exchange accounts, user owns the exchange account and explicitly authorizes narrowly scoped API credentials.
- Require withdrawal permission to remain disabled. Never request transfer/withdrawal permissions for an MVP trading adapter.
- Use IP allowlisting where supported, 2FA on exchange account, key expiry/rotation, and per-user credential isolation.
- Encrypt credentials with envelope encryption/KMS; never store plaintext keys in application tables, logs, analytics, frontend or mobile bundle.
- Do not let administrators view or export users' raw exchange secrets.
- Implement disconnect/revoke, key health status, audit trail and emergency kill switch.
- Use exchange subaccounts or dedicated accounts only if permitted by exchange terms and counsel.
- Never pool multiple customers' funds in one exchange account.

Binance explicitly classifies API permissions (e.g. TRADE and USER_DATA), states keys are sensitive, and advises keeping keys private. Default API keys do not have trading permission until enabled. For development, use separate testnet credentials and no production key.

Reference: https://developers.binance.com/en/docs/products/spot/rest-api

## Paper-trading engine requirements

- Synthetic user portfolio and virtual cash balances.
- Deterministic order simulation with market-data timestamp and source recorded.
- Explicit handling of spread, fees, slippage, partial fills, rejected orders and market closure.
- No claim that paper fills equal real execution.
- Strategy version, parameters, signal timestamp, risk checks and order decision recorded immutably.
- Per-user limits, maximum position, max notional, daily loss simulation limit and cooldown.
- Kill switch and no trading when data is stale or provider health is degraded.
- Backtest results include fees/slippage assumptions and avoid survivorship/look-ahead bias.
- Clearly label simulated P&L and virtual assets in every view/export.


## Implemented synthetic simulator (development)

The current API provides:
- An isolated virtual USD account with a synthetic 10,000 USD starting allocation and an auditable initial-cash ledger entry.
- Three fixed synthetic instruments: BTC/USD, ETH/USD and SOL/USD. These are demonstration reference prices, not live quotes.
- Market buy/sell orders, no leverage and no short selling.
- Integer micro-USD accounting and 8-decimal quantity units; no floating-point arithmetic for server-side balances.
- Server-calculated spread (10 bps), slippage (5 bps) and fee (10 bps).
- A 1,000 simulated USD maximum order notional and 20 orders per UTC day, enforced with an atomic account counter.
- Per-user cash accounts, positions, fee-inclusive cost basis, realized/unrealized simulated P&L, order history and immutable cash/order records.
- Idempotent order submission with a key bound to the original instrument, side and quantity. The web client retains the key after a network failure so a retry cannot create a second fill.
- Buy cash checks and sell position checks; users cannot spend negative cash or sell more than their position.

API routes:
- `GET /api/v1/paper-trading/market`
- `GET /api/v1/paper-trading/me`
- `POST /api/v1/paper-trading/orders`

The UI explicitly labels the environment synthetic. The simulator currently uses fixed demonstration prices and immediate full fills. It does not yet support partial fills, rejected-order history, market closures, live market data, backtesting, strategy bots or external exchange testnet execution. A future market-data adapter must enforce freshness and provider health before any live-data-based simulation is enabled.

## AI trading bot boundary

The AI model must not directly possess exchange secrets or call arbitrary exchange endpoints. Use a constrained execution service:
1. Model proposes a structured intent (instrument, side, quantity/notional, order type, rationale and confidence metadata).
2. Deterministic policy engine validates instrument allowlist, account consent, balance, limits, market status, risk limits and user configuration.
3. Human approval is required for any first live pilot unless a separately approved authorization model says otherwise.
4. Execution adapter applies idempotency, exchange constraints and order state reconciliation.
5. Risk service can reject or halt orders independent of the model.
6. Full audit log stores model/version, inputs, policy decisions, user consent and exchange order identifiers.
7. Model cannot change its own limits, enable withdrawals, transfer funds, or alter user consent.

AI output is not guaranteed to be accurate or profitable. Never advertise guaranteed returns or “most profitable trades.”

## Philippines legal and availability gate

Before user-connected trading or discretionary/automated execution, obtain Philippine legal advice on whether the actual activity requires SEC/BSP authorization, registration, a licensed intermediary or another approved structure. Confirm the current status of any exchange/provider with the relevant regulator and provider in writing.

BSP Memorandum No. M-2025-031 states the moratorium on issuance of new VASP licenses continued from 1 September 2025, subject to reassessment. This does not answer every possible model or substitute for current legal advice. A provider's developer API or testnet is not a regulatory license.

Reference: https://www.bsp.gov.ph/Regulations/Issuances/2025/M-2025-031.pdf

## Release gates

- **Demo:** paper trading only, synthetic balance, testnet credentials isolated.
- **Private technical pilot:** only after counsel confirms model and provider eligibility; explicit user consent, limited users and caps, security review.
- **Production:** written provider approval, applicable regulatory permissions, audited execution/risk controls, incident process, reconciliation, user disclosures and support.
