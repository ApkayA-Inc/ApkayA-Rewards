# ApkayA Rewards — Open Decisions Register

This register is the authority for product decisions. The product owner has confirmed the direction in the Approved Product Direction section below. Approval of a direction does not waive legal, provider, security, financial or technical launch gates.

## Status definitions

- **Confirmed direction:** explicitly selected by the product owner; detailed implementation parameters may remain open.
- **Open:** no decision made.
- **Researching:** options being evaluated.
- **Proposed:** recommendation exists but is not approved.
- **Blocked:** cannot proceed until a dependency is resolved.
- **Deferred:** intentionally moved to a later release.
- **Approved for release:** all required business, legal, provider, security and operational gates have evidence and sign-off.

## 1. Confirmed product direction (23 December 2026)

| ID | Product decision | Confirmed direction | Remaining boundary |
|---|---|---|---|
| PD-001 | Launch market | International | Launch country list, entity structure, country eligibility and feature-by-country matrix remain open. "International" does not mean every country at once. |
| PD-002 | Rewards model | Both non-redeemable points and redeemable rewards | Keep separate ledgers, terms, funding, eligibility and redemption rules. Redeemable rewards remain disabled until legal/provider approval and funded economics are confirmed. |
| PD-003 | Mining model | Virtual simulation and real mining through an established partner | Simulation must never be represented as real mining. Partner, evidence, contracts, economics, rights and country approvals remain open. |
| PD-004 | APKYA token | Plan for a mainnet launch | Token launch is a product intention, not authorization to deploy, sell, distribute or list. Chain, classification, rights, tokenomics, audits and jurisdictional approvals remain blockers. |
| PD-005 | Trading | Paper trading and AI strategy simulation first | No live customer trades, custody, investment management or promised returns in this scope. |
| PD-006 | Platforms | Android and iOS, alongside the web platform | Mobile framework, app-store publisher accounts, release sequence and app-store policy review remain open. |

## 2. Product and operating model — open

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-001A | First launch countries and rollout order | Open — international direction confirmed | Legal, tax, language, provider, data and app-store eligibility | Founder + counsel + providers |
| D-002 | Legal entity/entities and contracting operator | Open | Merchant onboarding, liability, tax and customer terms | Founder + counsel |
| D-003 | Exact first public release scope | Proposed staged launch | Must distinguish demo, private beta and production | Product approval |
| D-004 | Revenue mix, reward funding source and operating runway | Open | Rewards must be sustainably funded; no circular promises | Finance + product |
| D-005 | User eligibility, minimum age and restricted-user policy | Open | Privacy, advertising, games, token and financial-service obligations | Product + counsel |
| D-006 | Customer support hours, channels, service levels and escalation | Open | Disputes, complaints, operational readiness | Operations |
| D-007 | Legal terms, disclosures, refund/cancellation policy and complaint handling | Open | Consumer protection and provider onboarding | Counsel + operations |
| D-008 | Product languages, localization and FX display rules | Open | International usability and compliance | Product + finance |

## 3. Identity and communications — open

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-010 | Registration identifiers: email, phone or both | Open | Auth design and provider choice | Product |
| D-011 | Verification, MFA, recovery and step-up authentication policy | Proposed secure baseline | Account takeover and privileged actions | Security + product |
| D-012 | Transactional email provider | Unselected | Verification, receipts and notifications | Engineering + ops |
| D-013 | SMS/OTP provider and country coverage | Unselected | Cost, deliverability and abuse controls | Engineering + ops |
| D-014 | Auth/session framework and token/session lifetime | Proposed | Web/mobile security and revocation | Engineering |
| D-015 | KYC/KYB/age-verification triggers and vendor | Open; feature-dependent | Redeemable rewards, real mining, token and regulated activity eligibility | Counsel + compliance |

## 4. Payments, wallet and redeemable rewards — open / gated

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-020 | Wallet custody model | Open | Determines licensing, provider architecture and key controls | Product + counsel |
| D-021 | Payment provider(s) by country and permitted merchant use case | Xendit Test/Demo exists; merchant activation declined during KYC review | No live Xendit approval; alternatives require their own onboarding and approval | Founder + finance + counsel + providers |
| D-022 | Fiat/e-wallet currencies, settlement currencies and countries | Open | Asset catalogue, FX and settlement | Product + finance |
| D-023 | Internal user-to-user value transfers | Open; disabled by default | May create payment/remittance/custody obligations | Counsel |
| D-024 | Fees, limits, holds, refunds, chargebacks and disputes | Open | User terms, ledger and operations | Finance + operations |
| D-025 | Crypto custody, deposit/withdrawal and screening model | Open; no live custody | Security and country-specific regulation | Counsel + security + partner |
| D-026 | Redeemable reward form, conversion rate, minimums, expiry and redemption destinations | Open | Defines liability, provider support and user rights | Product + finance + counsel |
| D-027 | Funding reserve, liability cap and solvency controls for redeemable rewards | Open | Prevents unfunded reward promises | Finance |
| D-028 | Country-specific reward eligibility and redemption availability | Open | International restrictions | Counsel + providers |

## 5. Rewards and advertising — open / gated

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-030 | Two reward categories and their separation | Confirmed: non-redeemable points + redeemable rewards | Need distinct ledgers, UI labels, terms and controls | Product + finance |
| D-031 | Campaign funding and budget approval process | Open | Sustainable rewards | Finance |
| D-032 | Ad/offer providers and permitted rewarded formats by platform/country | Unselected | Network policy and revenue | Product + provider |
| D-033 | Referral eligibility, abuse rules and payout thresholds | Open | Sybil/fraud exposure | Product + security |
| D-034 | Reward expiry, reversals, disputes and account closure treatment | Open | Fairness and accounting | Product + counsel |
| D-035 | Whether rewards can be transferred, gifted, sold or converted | Open; default disabled | Legal and ad-network policy | Counsel + product |
| D-036 | Sponsored missions/offer-wall vendors and advertiser approval | Unselected | Revenue, privacy and offer validation | Product + privacy |

## 6. Mining and APKYA token — direction confirmed; launch blockers open

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-040 | Dual mining experience | Confirmed: simulation + future real mining partner | Must separate fictional progression from a real service | Product |
| D-041 | Real mining operator and evidence package | Open; partner not selected | Hardware, capacity, pool, contracts, payout evidence and operational due diligence | Product + independent reviewer |
| D-042 | Real mining pricing, capacity allocation, fees and payout formula | Open | Unit economics and user rights | Finance + operator + counsel |
| D-043 | APKYA mainnet launch intent | Confirmed as target direction; actual launch blocked | Requires legal, technical, economic and operational sign-off | Founder + counsel + engineering |
| D-044 | APKYA legal classification, rights and jurisdictions | Open / blocking | Determines permissible issuance, distribution, sale and transfer | Qualified counsel in relevant jurisdictions |
| D-045 | APKYA chain, token standard, supply, decimals, allocations, vesting and mint/burn policy | Open | Contract design and economics | Product + engineering + counsel |
| D-046 | APKYA utility, eligibility, transferability, redemption and market access | Open | User rights, consumer disclosures and regulation | Product + counsel |
| D-047 | Contract admin, governance, multisig, audit firm and incident controls | Open | Mainnet safety | Security + engineering |
| D-048 | Token distribution, treasury, liquidity and market-making policy | Open; no exchange listing assumed | Conflicts, market integrity, liquidity and regulatory risk | Founder + counsel + finance |
| D-049 | Real mining payout asset and its relationship, if any, to APKYA | Open | Avoids conflating mining service rewards and token issuance | Product + finance + counsel |
| D-050 | NFT utility/marketplace | Deferred | Adds custody, marketplace and IP risks | Product + counsel |

## 7. Trading and AI simulation

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-060 | Initial trading mode | Confirmed: paper trading and AI strategy simulation | Virtual balances only; no live customer execution | Product |
| D-061 | Market-data providers and supported instruments | Open | Data rights, reliability and coverage | Engineering + product |
| D-062 | Strategy catalogue, risk limits and evaluation metrics | Open | Prevents misleading performance claims | Product + quant/risk reviewer |
| D-063 | AI model provider, hosting, inference budget and data policy | Open | Cost, privacy and reproducibility | Engineering + privacy |
| D-064 | Whether any future live user-connected trading is pursued | Deferred pending legal review | Could create regulated activity | Founder + counsel |
| D-065 | Backtest methodology, simulation assumptions and performance disclosures | Open | Avoids misleading simulated results | Quant/risk reviewer |

## 8. Technology, platforms and operations — open

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-070 | Backend framework | Confirmed: NestJS + TypeScript | API implementation | Engineering |
| D-071 | ORM and migration tool | Confirmed: Prisma | Schema and workflow | Engineering |
| D-072 | Hosting provider, data regions and production budget | Free-tier shortlist only | Residency, reliability, cost and compliance | Engineering + ops + privacy |
| D-073 | Secrets manager and key-management architecture | Proposed; provider not selected | API credential and signing security | Security + engineering |
| D-074 | Mobile framework and native capability strategy | Open; Android and iOS confirmed | Delivery, wallet security, notifications and maintenance | Engineering |
| D-075 | App-store developer accounts, legal entity and release ownership | Open | App publication and payments policies | Founder + mobile lead |
| D-076 | Game engine and client architecture | Unity or Godot proposed | Performance and production pipeline | Game lead |
| D-077 | Blockchain RPC/indexer and wallet infrastructure providers | Unselected | Chain availability, cost and key model | Engineering + security |
| D-078 | Analytics, error monitoring, customer support and CRM vendors | Unselected | Privacy, service quality and operating costs | Operations + privacy |
| D-079 | Localization, accessibility and supported device matrix | Open | International and mobile acceptance | Product + QA |

## 9. Business and financial model — new open decisions

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-080 | Initial revenue priority and mix | Open; candidate streams documented | Determines MVP monetization and sales effort | Founder + finance |
| D-081 | Redeemable reward instrument, issuer and redemption destination | Open | Defines legal structure, provider and liability | Founder + counsel + finance |
| D-082 | Reward reserve policy, coverage threshold and liability cap | Open | Prevents unfunded promises | Finance + counsel |
| D-083 | Mining commercial role (agent, referral, marketplace, reseller or principal) | Open | Defines contractual obligations and margin | Founder + counsel |
| D-084 | APKYA token utility and whether any sale is contemplated | Open; no sale assumed | Legal classification, treasury and disclosures | Founder + counsel |
| D-085 | Advertising commercial model and allowed incentivized formats | Open | Determines provider fit, reward cost and fraud exposure | Product + provider |
| D-086 | Subscription and game purchase strategy/pricing | Open | Store billing, consumer terms and revenue | Product + finance |
| D-087 | First-year operating budget, spend limits and runway target | Open | Controls cloud, provider, legal and staffing commitments | Founder + finance |
| D-088 | Operating cash, reward reserves and any customer/partner funds segregation | Open | Prevents commingling and liquidity risk | Finance + counsel |
| D-089 | Production SMTP vendor, sender domain and deliverability setup | Open | Needed before account verification and recovery can send production mail | Engineering + operations |
| D-090 | Require verified email before public sign-in | Implemented as a safe MVP default; product approval pending | Affects account access and onboarding friction | Product owner |

| D-091 | Browser session absolute lifetime and maximum concurrent devices | Proposed safe default: 30-day absolute lifetime; no hard device cap yet | Product/security approval and retention policy required | Product + security |
| D-092 | Native mobile refresh-token transport and secure storage | Open; must use iOS Keychain / Android Keystore-backed storage, not browser cookies | Required before native mobile authentication ships | Mobile engineering + security |
| D-093 | Device metadata retention and expired-session cleanup schedule | Open | User-Agent data is retained until cleanup policy/job is implemented | Privacy + security |

## 10. Immediate next decisions, in priority order

1. **Country rollout:** choose the first 1–3 countries for initial public availability.
2. **Legal operator:** identify the contracting entity and where it is registered.
3. **Release scope:** approve partner demo, private beta and production feature matrix.
4. **Reward economics:** define redeemable asset, issuer, funding source, reserve and maximum liability.
5. **Wallet custody and payments:** decide whether ApkayA ever controls funds/keys or relies on approved third parties.
6. **Mining model:** choose the partner role and evidence requirements.
7. **APKYA design brief:** define utility, target users, rights, distribution and whether users pay to acquire it; do not deploy yet.
8. **Revenue priority and budget:** select initial revenue streams and set an operating spend ceiling.
9. **Identity and eligibility:** registration fields, minimum age, verification triggers and restricted countries.
10. **Technical stack and ownership:** approve backend, ORM, mobile framework, hosting/data regions, secret manager and accountable operators.

## Approval rule

A decision becomes **Approved for release** only when it includes the chosen option, alternatives considered, rationale, approver, date, affected documents, implementation impact, and vendor/legal/security evidence where applicable. A confirmed product direction alone does not satisfy this rule. Until then, use a safe reversible default or keep the feature disabled.

## Related business model specification

See [International Business and Financial Model](INTERNATIONAL_BUSINESS_AND_FINANCIAL_MODEL.md) for revenue lines, reward funding and reserves, wallet/ledger economics, mining unit economics, token financial boundaries, advertising margins, operating costs, international market-entry checks and approval gates.


## 11. Administrator operations decisions added 26 December 2026

| ID | Decision | Status | Why it matters | Owner |
|---|---|---|---|---|
| D-094 | First SUPER_ADMIN bootstrap, recovery and break-glass process | Open | Public registration must never grant privileged roles; privileged access needs a controlled recovery path | Founder + security |
| D-095 | Account closure, data retention, appeal and reinstatement policy | Open | Determines what CLOSED means operationally and how privacy/legal retention duties are met | Product + legal/privacy |
| D-096 | Maker-checker approval thresholds for staff role changes and account closure | Open | Prevents one operator from unilaterally making high-impact administrative changes | Operations + security |
| D-097 | Privileged staff MFA/passkey enforcement and recovery policy | Open; required before production admin access | Protects high-impact administrative accounts from password/session compromise | Security |
| D-098 | Independent audit-log export, retention and monitoring destination | Open; required before production | The database trigger is not protection against privileged database owners or infrastructure compromise | Security + operations |


## 12. Admin configuration and UI platform decisions added 26 December 2026

| ID | Decision | Status | Why it matters | Owner |
|---|---|---|---|---|
| D-099 | Adopt Astryx as the shared React component system incrementally; keep the ApkayA brand shell and migrate screens only after visual/build review | Confirmed direction; beta dependency review remains required | Establishes consistent accessible components without forcing a full visual redesign or introducing an unverified large migration | Product + frontend |
| D-100 | Define the authoritative evidence format, approver and retention period for country-level compliance approval references | Open; required before enabling a launch country | A boolean plus an evidence reference is only a workflow marker; legal approval must be traceable to reviewed records | Compliance + legal |
| D-101 | Select the production secret manager and canonical reference format for payment/ad provider credentials | Open; required before provider activation | Configuration stores references only; the API still needs a trusted server-side resolver and rotation process | Security + platform |
| D-102 | Define emergency rollback and config-version retention policy, including whether rollback requires a fresh approval cycle | Open | Published versions are immutable history; a safe rollback should publish a new version rather than rewrite history | Operations + security |
| D-103 | Roll out domain-specific configuration forms, prioritizing countries/currencies/providers/networks | Partially implemented: structured country, currency, network and provider editors are in place; feature flags remain advanced JSON | Improves operator usability while preserving API-side schema validation; feature-flag controls and usability review remain | Product + frontend |
| D-104 | Define the Astryx beta upgrade cadence, supported version window and visual regression approval owner | Open | Astryx is beta; aligned package versions, controlled upgrades and regression evidence are required | Frontend + QA |


## 13. Reward expiry, reversals and fraud operations — open decisions (27 December 2026)

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-105 | Reward expiry policy: absolute campaign expiry versus a validity period from earning/claiming; advance notice and grace period | Open. API supports an optional absolute campaign timestamp only; no expiry is applied by default | Defines user expectations, consumer disclosures and expiry liability | Product + legal + finance |
| D-106 | Points consumption/allocation order when points are spent (FIFO, earliest-expiry-first or another documented method) | Open. Points cannot currently be spent or redeemed | Required to identify which earned lots remain available when an award expires or is reversed | Product + finance + engineering |
| D-107 | Customer dispute and appeal process for reward reversals, fraud holds and expiry shortfalls | Open. Internal cases are available; no customer appeal flow exists | Protects legitimate users from false positives and mistaken reversals | Product + support + legal |
| D-108 | Fraud evidence schema, permitted data categories, retention period and access policy | Open. Current API accepts structured metadata; production evidence governance is not approved | Avoids over-collection of personal/device data and preserves defensible investigations | Privacy + security + legal |
| D-109 | Expiry processor schedule, timezone, batch size, retry policy, alerting and operational owner | Open. A SUPER_ADMIN can manually trigger the idempotent processor | Expiry must be predictable, observable and recoverable before automation | Operations + engineering |
| D-110 | Whether all reversals require independent SUPER_ADMIN approval or only reversals above an approved risk/value threshold | Current development default: every manual reversal requires a different SUPER_ADMIN | Defines staff workload and the maker-checker control boundary | Founder + finance + security |
| D-111 | Handling of already-spent or otherwise unavailable expired/reversed points | Current fail-closed behavior: do not create a negative balance; open a high-severity review case | Avoids silently creating user debt or corrupting balances | Product + finance + legal |
