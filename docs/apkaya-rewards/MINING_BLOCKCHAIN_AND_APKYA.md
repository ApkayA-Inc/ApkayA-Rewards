# Mining, Blockchain and APKYA Technical Plan

**Status:** Conditional future workstream. No real mining service, token contract, custody or blockchain transaction feature is currently implemented or approved.

## 1. Three distinct product concepts

### Virtual mining simulation
- A game/progression mechanic only.
- Simulated hashrate, time, boosts and output are fictional display values.
- Stored separately from wallet/financial ledgers.
- Cannot create crypto deposits, withdrawals, redeemable rewards or claims against hardware.
- UI and terms must explicitly say "simulation".

### Real cloud-mining service
A separate commercial service, not a visual mode switch. Before offering it, verify:
- Operator legal identity and authority over hardware.
- Physical facility/equipment evidence and independent capacity measurement.
- Pool/operator contracts, uptime, maintenance, energy/hosting costs and fees.
- Allocation method per customer, measurement source, payout calculation and deductions.
- Downtime, difficulty, reward volatility, termination and refund terms.
- Customer asset rights, custody and payout path.
- Country-specific legal review and consumer risk disclosures.

Never market simulated output as mined cryptocurrency or promise a fixed return.

### APKYA token
APKYA is a proposed reward/utility token. Unresolved: legal classification, chain, contract, supply, allocations, vesting, utility, transferability, governance, custody, redemption, market/liquidity and tax treatment. Do not deploy to mainnet or sell/transfer tokens before independent approval.

## 2. Chain selection process

Do not choose a chain based only on low fees or popularity. Score candidate networks on:
- Regulatory and business feasibility.
- Wallet/custody and provider support.
- Security model, ecosystem maturity and audit tooling.
- Transaction fees, throughput, finality and reorg behavior.
- Token standards, account model and recovery.
- Indexing/RPC provider availability and redundancy.
- Explorer support, bridge risk and monitoring.
- User geography, exchange access and support burden.

The chain decision must be a signed product/engineering/legal decision record. Avoid cross-chain bridges in the first token release.

## 3. RPC and chain data

- Use backend-only authenticated RPC endpoints.
- Separate testnet and mainnet endpoints, quotas and credentials.
- Do not expose RPC tokens in browser bundles or mobile apps.
- Support provider failover only after consistency checks.
- Index chain events with block height/hash, transaction hash, log/index and confirmation depth.
- Handle reorganizations by marking observations reverted and applying compensating internal state transitions.
- Do not credit deposits on unconfirmed observations.
- Monitor lag, error rate, rate limits and provider outages.

## 4. Signing and custody

- Never store seed phrases or raw private keys in source code, database, client storage, logs or support tools.
- Decide explicitly between a non-custodial wallet model and a regulated custody/partner model.
- If server-side signing is approved, use audited custody/HSM/KMS-backed signing with strict transaction policy, allowlists, limits, approvals and key rotation.
- Separate online operational keys from governance/treasury keys.
- Use multisig and timelock for contract ownership and upgrades where applicable.
- Require withdrawal simulation, destination screening, rate limits and emergency pause.
- RPC access is not a signing solution; an API key does not custody assets.

## 5. Smart contract release gate

Before mainnet:
- Token utility and economics approved.
- Contract source and compiler settings pinned.
- Unit, integration, fuzz, invariant and fork tests pass.
- Independent audit and remediation complete.
- Ownership/admin controls use multisig and documented timelock.
- Upgrade, pause, mint/burn and role privileges are disclosed.
- Deployment and verification reproducible.
- Monitoring and incident response rehearsed.
- Legal, tax, custody and exchange/provider reviews recorded.

## 6. User-facing disclosures

Explain token rights and restrictions, transferability, fees, network risk, custody model, loss/recovery limitations, volatility, redemption limits and whether the token is usable only in the platform. Do not promise price appreciation, passive income, profit or guaranteed mining returns.

## 7. Acceptance gates

No real mining or token feature can be marked complete based on UI, testnet deployment or an RPC response. Require operator evidence, legal approval, independent technical review, reconciliation, user disclosures, support operations and signed go/no-go.
