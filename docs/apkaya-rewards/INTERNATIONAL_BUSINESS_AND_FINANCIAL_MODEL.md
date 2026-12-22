# ApkayA Rewards — International Business and Financial Model

**Status:** Working specification; not a financial forecast, legal opinion, provider approval or investment offer.  
**Last updated:** 23 December 2026.  
**Applies to:** Web, Android, iOS, admin operations, rewards, wallet, advertising, mining, APKYA token and paper trading.

## 1. Purpose and confirmed direction

This document defines how ApkayA may earn revenue, fund rewards, account for liabilities, control financial exposure and expand internationally without conflating unrelated forms of value.

Confirmed product direction:
- International market ambition with staged country rollout.
- Both non-redeemable points and redeemable rewards.
- Virtual mining simulation and a future real mining partner service.
- APKYA mainnet launch as the intended target, subject to launch gates.
- Paper trading and AI strategy simulation first.
- Web, Android and iOS.

These choices do not establish that ApkayA has a financial-services licence, an approved merchant account, a mining operator, token rights, or permission to serve every country. The current Xendit account is a Demo/Test account; the merchant activation application was declined during KYC review. It must not be described as a production approval or used to accept live payments.

## 2. Business model: distinct revenue lines

Potential revenue lines are hypotheses until validated with actual customer demand, signed provider terms, costs and applicable law.

| Business line | Potential payer | Potential revenue | Core costs / risks | Initial status |
|---|---|---|---|---|
| Advertising inventory | Advertiser / ad network | Net valid impressions, clicks or completed views | Invalid traffic, low fill, policy restrictions, privacy, revenue share | Research/sandbox |
| Sponsored missions | Advertiser / brand | Fixed campaign fee or verified action fee | Fraud, refunds, advertiser disputes, reward funding | Demo configuration |
| Subscriptions / VIP | User | Recurring or one-off subscription | Store fees, refunds, support, consumer rules, benefits liability | Proposed |
| Digital game goods | User | Cosmetic or gameplay purchase | Store commissions, chargebacks, age rules, odds disclosures, balancing | Demo only |
| Partner-operated mining service | Customer, only if permitted | Disclosed service fee or contracted commission | Operator cost, downtime, capacity, performance, disputes, legal classification | Not enabled |
| Payment / wallet services | Not assumed | No fee model until approved provider and legal structure | Custody, payment regulation, fraud, chargebacks, reconciliation | Not enabled |
| APKYA token | Not assumed as business revenue | No token sale revenue assumed in base operating plan | Securities/crypto classification, consumer risk, treasury, liquidity, market abuse | No sale / no revenue assumed |
| Trading product | Not assumed | No trading profits or customer returns assumed | Financial regulation, data rights, model risk, suitability, misleading claims | Paper simulation only |

**Do not count** token appreciation, speculative treasury gains, user deposits, reward budget transfers, gross payment volume or simulated trading P&L as operating revenue.

### Revenue recognition discipline

- Record gross billings, provider deductions, refunds, taxes, chargebacks and net proceeds separately.
- Recognize revenue only under the applicable accounting policy after the relevant performance obligation is satisfied.
- User deposits, stored value, reward reserves and token-sale proceeds (if ever legally allowed) are not automatically revenue.
- Record partner commissions only when contractually earned and independently reconcilable.
- Keep forecasts explicitly labelled as assumptions until supported by signed contracts and observed data.

## 3. Reward economy and funding model

### 3.1 Separate value classes

The platform must maintain separate balances, ledgers, UI labels, terms, funding sources and admin permissions for:

1. **Promotional points:** non-redeemable loyalty units; no cash value, external transfer or guaranteed conversion.
2. **Redeemable rewards:** a distinct obligation or program entitlement, only when asset, redemption, country, provider, funding and legal requirements are approved.
3. **Game currencies/items:** gameplay-only balances and inventory.
4. **Fiat / e-money:** value held by a regulated payment provider or another legally approved arrangement; do not imply ApkayA holds customer funds unless that is the approved model.
5. **Crypto assets / APKYA:** separate asset and custody model, only when enabled.
6. **Virtual mining output:** simulated game progression with no claim to actual crypto or a real-world asset.
7. **Real mining service allocation:** contract-defined service rights and measured partner output, if approved.
8. **Paper-trading cash and P&L:** virtual simulation only, not withdrawable or investable money.

No conversion path between these classes should exist by default. Every permitted conversion needs a written rule, a ledger transaction type, a funding source, country eligibility, fraud controls and approval.

### 3.2 Non-redeemable points

- Earn only from configured, eligible and server-verified events.
- Campaign budgets and per-user caps must be configured before activation.
- Use immutable reward events and idempotency keys to prevent duplicate claims.
- Define expiry, reversal, account closure and appeal rules in the published terms.
- Points must not be displayed with a currency symbol or language implying cash value.
- Points are not a liability for cash redemption unless the actual terms or law create such an obligation; obtain accounting/legal review of the final design.

### 3.3 Redeemable rewards

Before activation, document:
- What the user receives (e.g. voucher, gift card, fiat payout, or another defined asset).
- Who is legally obligated to provide it.
- Funding source and segregated reserve or prefunded balance, as appropriate.
- Conversion formula, minimum/maximum, fees, expiry and payout timing.
- Supported countries, user eligibility, KYC/age checks and sanctions/fraud screening where applicable.
- Refund, reversal, failed payout, dispute, abandoned account and insolvency treatment.
- Tax, accounting, consumer disclosures and provider terms.

**Reserve rule:** do not issue redeemable reward entitlements unless the program has sufficient approved and available funding under the reserve policy. The reserve must not be funded by assumed future token appreciation, future ad revenue not yet earned, or new user deposits unless the legal and accounting model expressly permits it.

### 3.4 Reward liability control

At minimum, finance must monitor:

- Outstanding redeemable reward obligation.
- Available eligible reserve.
- Pending redemptions and payout holds.
- Expired/reversed entitlements.
- Provider settlement receivables and reconciliation exceptions.

Suggested control metric:

`Reserve Coverage = Eligible Available Reserve / Outstanding Redeemable Obligation`

The minimum permitted coverage ratio is **not set in this document**. Finance and counsel must define it based on the legal structure, settlement timing, volatility, chargeback exposure and accounting treatment. Until approved, the redeemable feature remains disabled.

## 4. Wallet, payments and ledger economics

### 4.1 Wallet role

The first working demonstration uses sandbox balances and ledger test data. It must not accept deposits, promise withdrawals or imply custody.

Before production money movement, decide whether:
- A regulated provider owns the customer relationship and holds funds, with ApkayA displaying provider-backed balances; or
- ApkayA itself holds, controls or transmits customer funds/assets under a separately approved legal and licensing model.

The default design preference is to avoid ApkayA custody and use appropriately approved providers, but this is a recommendation, not an approved legal conclusion.

### 4.2 Double-entry ledger

- Maintain separate accounts per user, asset, liability/revenue/expense class and clearing account.
- Amounts use integer atomic units; never binary floating point.
- Each posted journal transaction balances debit and credit totals per asset.
- Posted journals are immutable. Corrections use compensating entries.
- Idempotency keys prevent duplicate provider events, reward claims, payouts and webhook processing.
- Holds reduce available balance but do not rewrite posted history.
- Provider transactions are reconciled to bank/provider statements and internal journals.
- Unexplained differences, stale settlements or failed controls block affected payouts and trigger an exception workflow.

### 4.3 Payment provider evaluation

Evaluate each provider for:
- Legal entity and merchant-country eligibility.
- Exact permitted use case (digital services, rewards, game purchases, crypto-related activity, mining-related services, subscriptions).
- Supported countries, currencies, payment methods and settlement accounts.
- Prohibited/restricted business categories and reserve/rolling-hold rights.
- Fees, FX, refunds, chargebacks, payout timing and minimums.
- API/webhook security, idempotency, sandbox realism and reconciliation exports.
- Data processing, retention, support SLA and termination rights.

An API key or successful sandbox call does not mean the provider has approved the business model.

## 5. Mining business model

### 5.1 Simulation

- A game mechanic only.
- Virtual hashrate and simulated output are not a mining contract, asset, investment or payout claim.
- The UI must label all numbers as simulated and exclude them from the financial ledger.

### 5.2 Real partner-operated mining

Do not market or sell until a partner and legal model are approved. Due diligence must cover:
- Legal operator identity, beneficial ownership, jurisdiction and litigation/insolvency checks.
- Facility location, hardware inventory, power contracts, uptime history and site evidence.
- Pool accounts, hashrate measurement, rejected shares, difficulty, fees and payout history.
- Independent evidence of capacity and customer allocation; no reliance on screenshots alone.
- Contracting role: principal, reseller, marketplace, agent or referral partner.
- Who owns equipment, bears downtime risk, receives mining output and pays users.
- Electricity, hosting, maintenance, pool, custody, network and conversion fees.
- Payout asset, minimums, frequency, confirmations, price/FX methodology and reconciliation.
- Downtime, force majeure, termination, refunds, operator insolvency and customer complaint process.
- Country-specific legal review and advertising disclosures.

### 5.3 Unit economics

Calculate contribution margin per contract or customer cohort:

`Net Mining Contribution = Customer Fees - Operator Charges - Pool/Network Fees - Hosting/Electricity - Payment/FX Costs - Support/Fraud Costs`

All inputs must be evidenced by partner contracts, statements or independent measurements. Do not promise fixed output or profit where actual production varies.

## 6. APKYA token business and financial boundaries

The mainnet launch is an intended target, not a revenue assumption or immediate implementation authorization.

A separate tokenomics and legal design must define:
- Utility and user rights; whether it is consumptive, governance, payment, investment-like or another category.
- Supply, decimals, allocations, treasury, vesting, unlocks and mint/burn controls.
- Distribution channels, eligibility, restrictions, transferability and any purchase/sale model.
- Chain, token standard, contract admin, multisig, timelock, upgrade policy and emergency pause.
- Liquidity, market access and conflicts of interest, if any; no exchange listing or market-making assumption.
- Treasury accounting, custody, tax and disclosure.
- Independent smart-contract audit, remediation and deployment verification.
- Country-by-country legal approval before offering, distributing, selling or enabling transfers.

Do not use token-sale proceeds or token price appreciation to fund recurring rewards, payroll, cloud bills or mining payouts in the base business plan. Do not promise a token price, guaranteed returns, passive income or guaranteed liquidity.

## 7. Advertising and sponsored mission economics

For every provider and campaign, record:
- Advertiser/provider, format, placement, eligible countries and user age rules.
- Commercial model (CPM, CPC, CPA, fixed sponsorship or other contracted model).
- Validation event and evidence source.
- Invalid traffic deductions, clawbacks, payout threshold and settlement schedule.
- Reward share, platform share, taxes, provider deductions and net contribution.
- Privacy/consent requirements, SDK permissions, tracking and data retention.
- Provider restrictions on incentivized traffic, offer walls, gaming, crypto, financial content and reward promises.

Only credit rewards after server-side verification of a valid event. Never trust a client callback or client-supplied completion flag. A provider reporting a conversion does not itself prove that the resulting reward is funded and payable.

Suggested campaign margin:

`Campaign Contribution = Collected Advertiser Revenue - Provider Fees - User Rewards - Taxes - Fraud/Clawbacks - Campaign Operations`

If revenue is not yet collected or is subject to reversal, apply a conservative payout holdback defined by finance; do not invent a universal percentage.

## 8. Trading and AI strategy simulation economics

- Initial mode is paper trading only.
- No customer deposits, live orders, managed portfolios, custody or revenue based on customer trading gains.
- Virtual cash is created by a documented simulation rule and has no redemption path.
- Market-data use must comply with provider licensing and display requirements.
- Simulations record timestamps, price source, spreads, fees, slippage, latency assumptions, strategy version and risk checks.
- AI suggestions are non-binding proposals. Deterministic risk controls validate every simulated order.
- Backtests and simulated returns must disclose assumptions, survivorship/look-ahead bias limitations and that past or simulated performance does not predict real results.
- Any future live-trading model requires a separate legal, provider, security, suitability, risk and product approval.

Potential future revenue from subscriptions or analytics must be independently validated; never book simulated P&L as revenue.

## 9. Operating costs and free-tier strategy

The project should minimize cash burn for a partner demonstration, but “free” tiers are not a production guarantee. Free plans can have quotas, sleep/hibernation, data limits, regional restrictions, no SLA, changed terms or sudden pricing.

Track at least:
- Domain and DNS renewal.
- Web/app hosting, compute, database, storage, bandwidth and backups.
- Email, SMS/OTP and push notifications.
- KYC/age checks and fraud screening, if required.
- Payment processing, FX, chargebacks and settlement fees.
- RPC/indexer, blockchain gas, wallet/key management and audits.
- Ad SDK/provider deductions.
- AI inference and market-data licensing.
- App-store developer account fees.
- Monitoring, security testing, support and legal/accounting.
- Partner due diligence, mining operations and insurance, if relevant.

For each vendor, record the free quota, overage price, billing trigger, card requirement, inactivity policy, data export path, region, SLA, production suitability and fallback. Use free tiers for development/demo only where permitted. Maintain a budget alert and hard spend limit. Do not store production secrets in source control or expose them to browser/mobile bundles.

## 10. Financial planning model and required inputs

No revenue forecast is published until the following assumptions are supplied and evidence is available.

### User and engagement assumptions
- Monthly active users, new registrations, verified-user rate and retention.
- Country mix, age/eligibility mix and device split.
- Mission completion, ad engagement, conversion and fraud rates.

### Revenue assumptions
- Ad fill, valid impressions/completions, net eCPM or contracted action fee.
- Sponsored campaign volume, collection timing and clawbacks.
- Subscription conversion, price, churn, store fees and refunds.
- Game purchase conversion, average order value, platform fees and refunds.
- Mining customer volume, contracted price, operator cost and realized output (only after partner evidence).

### Cost assumptions
- Hosting, storage, bandwidth, email/SMS, AI and market data.
- Payment/FX fees, provider reserves, chargebacks and fraud losses.
- Staff/contractor, legal, tax, audit, support and insurance.
- Mobile store, RPC, custody, security audit and incident costs.

### Monthly model

For each month and country, calculate:

`Net Revenue = Collected Gross Revenue - Refunds - Taxes - Provider Deductions - Chargebacks`

`Contribution Margin = Net Revenue - Direct Variable Costs - Funded User Rewards`

`Operating Result = Contribution Margin - Payroll - Legal/Compliance - Infrastructure - Marketing - Other Operating Costs`

`Cash Runway (months) = Unrestricted Cash / Average Monthly Net Cash Burn`

Do not include restricted reserves, customer funds, unpaid invoices, speculative tokens or uncollected ad network balances as unrestricted cash. Model downside scenarios, settlement delays and provider termination.

## 11. Financial controls and segregation of duties

- Separate operating cash, reward reserves, customer funds (if any), token treasury (if any) and partner settlement accounts.
- Two-person approval for payout batches, reserve releases, high-value refunds, token treasury movements and critical provider changes.
- Finance operators cannot approve their own payout or modify the ledger.
- Immutable audit trail for pricing, fees, rewards, limits, exchange rates and admin changes.
- Daily provider reconciliation where settlement data is available; investigate and document exceptions.
- Daily reserve coverage and outstanding reward liability review once redeemable rewards are enabled.
- Monthly close, access review, exception sign-off and vendor invoice reconciliation.
- Maintain emergency pause controls for deposits, withdrawals, redemptions, reward issuance, mining allocations, token actions and ads.
- No manual database balance edits. Use approved journal/reversal workflows.

## 12. International market entry framework

“International” is the long-term target, not a single legal market. Before launch, create a country-feature matrix for each candidate country.

Evaluate:
- Legal entity and right to market/contract.
- Payment provider and settlement availability.
- Consumer protection, digital content, subscription and refund rules.
- Privacy, cross-border transfers, data residency and retention.
- Advertising, incentivized traffic, children/age and tracking rules.
- Rewards, stored value, gift cards, e-money, money transmission and tax.
- Crypto asset/token offering, custody, exchange and promotion rules.
- Mining/cloud-mining/asset-backed service classification.
- Trading/financial promotions and market-data restrictions.
- App-store availability, local language and customer support.
- Sanctions, restricted parties, AML/CFT and reporting obligations where applicable.

Use qualified counsel in relevant jurisdictions. Maintain a feature-specific enable/disable decision with approver, legal memo/reference, effective date and next review. If eligibility is unknown, keep the feature disabled.

### Philippines is not assumed to be the only market

The founder is currently operating from the Philippines, but the product owner selected international market ambition. The first launch jurisdictions and legal entity are still open. Do not assume a Philippine entity or regulatory status without confirmation and professional advice.

## 13. Business model approval gates

| Gate | Required evidence | Default until approved |
|---|---|---|
| Demo website and sandbox | Accurate labels, privacy/security review, no real value movement | May proceed |
| Advertising | Network acceptance, country/format policy, valid callback, privacy review | Test mode / no paid claims |
| Redeemable rewards | Legal analysis, asset/issuer, provider approval, reserve and reconciliation | Disabled |
| Fiat/e-wallet payments | Merchant approval for exact use case, legal model, settlement and dispute controls | Sandbox only |
| User-to-user transfers | Custody/remittance analysis, permitted provider flow, fraud/AML controls | Disabled |
| Real mining | Verified operator, contract, economics, payout proof and country approval | Simulation only |
| APKYA token | Legal classification, utility, tokenomics, audit, custody/governance and country approvals | No mainnet / no sale / no distribution |
| Trading | Paper simulation review; any live activity separately approved | Paper only |
| NFT/marketplace | IP, custody, consumer, tax and marketplace review | Deferred |

## 14. Open business decisions and action owners

The following remain unresolved and are tracked in [Open Decisions Register](OPEN_DECISIONS_REGISTER.md):

1. First 1–3 launch countries and country rollout order.
2. Contracting legal entity, operating company and beneficial ownership.
3. Exact first public release: partner demo, private beta or commercial launch.
4. Revenue priority and 12-month operating budget/runway.
5. Redeemable reward instrument, issuer, funding source, reserve and liability cap.
6. Reward expiry, conversion, minimums, fees, redemption destination and eligibility.
7. Custody model and whether ApkayA ever controls fiat or crypto.
8. Payment provider shortlist for each exact merchant use case; Xendit is currently demo/test only and prior merchant activation was declined.
9. Real mining role: agent/referral/marketplace/reseller/principal; operator and evidence requirements.
10. APKYA utility, target users, token rights, supply, allocations, distribution and jurisdictions.
11. Whether any token sale is contemplated; no sale is assumed.
12. Initial ad providers and whether incentivized traffic/rewarded placements are allowed.
13. Subscription/game monetization, prices, age rules and app-store billing strategy.
14. Finance, compliance, support and incident-response accountable owners.
15. Budget ceiling and vendor cost approval thresholds.

## 15. Approval and change control

Every approved financial/business decision must record:
- Decision ID and selected option.
- Alternatives considered and rationale.
- Named approver and date.
- Countries and features affected.
- Revenue, cost, liability and accounting impact.
- Legal/provider/security evidence.
- Required terms, disclosures, tests and operational procedures.
- Review date and rollback/disable mechanism.

Changes to reward rates, redemption ratios, payout fees, mining allocations, token supply/distribution, trading claims or provider credentials require controlled approval and audit logging.

## 16. Immediate recommended next step

Complete a founder decision workshop for the first launch countries, legal entity, redeemable reward form/funding, wallet custody model and first-release revenue priority. These decisions unblock vendor selection and a defensible partner-facing financial model. Do not fabricate forecast figures; build the spreadsheet only after the assumptions are confirmed and sourced.
