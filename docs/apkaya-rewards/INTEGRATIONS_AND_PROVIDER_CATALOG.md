# External Integrations and Provider Catalog

**Research checked:** 23 December 2026. Provider pricing, limits, terms, geography and eligibility can change. Recheck official sources before implementation. No provider is approved, contracted or production-connected unless explicitly stated.

## Provider selection rules

1. Define exact activity, country, legal entity, funds flow and customer promise.
2. Verify API capability, sandbox, webhook security, idempotency, reconciliation, limits, data residency and support.
3. Verify fees, settlement, reserves, refunds, disputes and payout restrictions.
4. Obtain written confirmation that the provider permits ApkayA's actual model.
5. Record environment, credential owner, production approval and review date.

## Candidate integration inventory

| Capability | Candidate | Free/demo availability found | Current ApkayA status / restrictions |
|---|---|---|---|
| Frontend hosting | Cloudflare Pages | Free tier and `pages.dev` hostname | Recommended for demo; limits apply |
| Backend hosting | Render Free / Cloudflare Workers | Render Free can run Node services; Workers have free allowance | Render sleeps after 15 minutes idle and is not production; Workers require compatible architecture |
| PostgreSQL | Neon Free | 1 GB/project, 100 CU-hours/project/month, 5 GB egress/project | Recommended demo DB only; scale-to-zero and limited recovery |
| Object storage | Cloudflare R2 | 10 GB-month, 1M Class A and 10M Class B operations in free allowance | Candidate for demo assets; private bucket for sensitive files |
| Email | Resend Free | 3,000/month, 100/day in current plan | Candidate for low-volume test/early demo |
| Bot protection | Cloudflare Turnstile Free | Up to 20 widgets; unlimited challenges in published free plan | Recommended for forms with backend verification |
| Error monitoring | Sentry | Free tier subject to quotas | Candidate; check retention/limits |
| Analytics | PostHog | Free tier subject to quotas | Candidate; privacy/consent review |
| Payment collection/payouts | Xendit | Test/Demo account available | Merchant activation declined during KYC; no live payment approval |
| Exchange trading test | Binance Spot Testnet | Free test network with virtual assets | Candidate for paper/testnet only; no live execution |
| Exchange market data | Binance public endpoints, Kraken public endpoints, Alpaca Basic for supported markets | Public data / limited free market data | Market-data adapter only until account, country, instrument and terms checked |
| Ad monetization | Google AdMob, Unity LevelPlay | SDK/test ads and self-service onboarding | No network approved for production; reward eligibility restrictions apply |
| Wallet connection | WalletConnect | Project ID available through developer portal; current free quota not verified | Candidate for user-controlled wallet connection only |
| Wallet infrastructure | Coinbase Developer Platform | Developer APIs available; product pricing/eligibility must be verified | Candidate only; distinguish user-controlled from platform-controlled wallet |
| Blockchain RPC | Alchemy | 30M compute units/month, 15 req/s on published free tier | Candidate for testnet/read-only development |
| Smart contracts | Foundry / Hardhat | Open-source tooling | Testnet only; no mainnet issuance authorized |
| SMS / OTP | Twilio Verify or regional provider | Account trial/credits vary | Not selected; SMS charges and sender eligibility likely |
| Domain | Cloudflare provider subdomain; paid registrar for custom domain | `pages.dev` free; .com is paid | Use provider subdomain for demo; purchase branded domain when justified |

## Xendit account status and project approach

The project owner supplied two Xendit activation emails. They state that merchant activation was declined during KYC review because some business proof / website / app documents or details were invalid or did not meet requirements. The second notice says the decision is final and cannot be appealed. The project owner currently has a Demo/Test account.

The emails do not establish that absence of a live website was the sole reason. Treat this as a business-verification rejection, not a confirmed single-issue website rejection.

**Allowed project use now:** existing Test/Demo environment for simulated payment flows, webhooks, failure scenarios and reconciliation tests. Test-mode transactions do not move real money. Do not represent this as merchant approval.

**Production restriction:** no live transactions, deposits, payouts or customer funds until Xendit explicitly approves the merchant and exact business model and enables the required channels. Do not create another account or submit altered facts to bypass the decision. Ask Xendit Philippines support in writing whether a new application is permitted and what evidence is required.

## Trading provider boundaries

- Start with market data and paper trading; Binance Spot Testnet is virtual-only.
- Do not use a live exchange API key in the demo.
- No withdrawal permission; no pooled customer funds; no platform-controlled trading for customers without legal approval.
- Separate public market data, user account access and trade permissions.
- Encrypt any authorized user credentials and keep them backend-only.
- See [Trading Integration and Paper Trading](TRADING_INTEGRATION_AND_PAPER_TRADING.md).

## Advertising provider boundaries

- Use test ad units and test devices only during development.
- Google AdMob rewarded ads cannot be used to reward users with direct monetary items such as cash, cryptocurrency or gift cards; rewards must meet non-transferability and policy conditions.
- Use server-side verification and an idempotent reward ledger.
- See [Advertising and Reward Network Policy](ADS_AND_REWARD_NETWORK_POLICY.md).

## Wallet provider boundaries

- Start with a sandbox ledger and mock balances.
- WalletConnect is a connection protocol, not a custodian or payment gateway.
- Coinbase CDP products differ between user-controlled wallets and developer-controlled server wallets; verify price, availability and legal implications.
- Never collect seed phrases or expose provider API secrets to frontend code.
- See [Wallet Connectivity and Credentials](WALLET_CONNECTIVITY_AND_CREDENTIALS.md).

## Free-tier hosting and budget

See [Free-Tier Stack and Budget Plan](FREE_TIER_STACK_AND_BUDGET.md). Vercel Hobby is not selected for the commercial product because its terms restrict it to personal/non-commercial use. GitHub Pages is not selected for the transactional commercial product. Render Free is demo-only.

## Provider maturity states

**Not evaluated → Candidate → Technical review → Legal/commercial review → Sandbox configured → Sandbox verified → Production approved → Production active → Suspended / Retired.**

## Adapter requirements

Each adapter must define supported countries/currencies, limits/fees, test/live separation, schema validation, idempotency, webhook verification/replay handling, reconciliation, timeout/retry behavior, privacy fields/retention and contract tests.

## Official references

- Xendit: https://docs.xendit.co/docs/create-account
- Xendit API keys: https://docs.xendit.co/docs/api-keys
- Xendit Test Mode: https://help.xendit.co/hc/en-us/articles/360025424692-What-can-I-do-in-Test-Development-Mode
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Render Free: https://render.com/docs/free
- Neon plans: https://neon.com/docs/introduction/plans
- Cloudflare R2: https://www.cloudflare.com/plans/developer-platform/
- Turnstile plans: https://developers.cloudflare.com/turnstile/plans/
- Resend pricing: https://resend.com/pricing
- AdMob rewarded ad policy: https://support.google.com/admob/answer/7313578
- AdMob test ads: https://developers.google.com/admob/android/test-ads
- Binance Spot Testnet: https://developers.binance.me/en/docs/products/spot/testnet/general-info
- Kraken API overview: https://docs.kraken.com/exchange/guides/overview
- Alpaca market data: https://docs.alpaca.markets/us/docs/about-market-data-api
- Alchemy pricing: https://www.alchemy.com/pricing
- WalletConnect: https://cloud.walletconnect.com/
- Coinbase CDP: https://docs.cdp.coinbase.com/get-started/overview
- BSP VASP memorandum: https://www.bsp.gov.ph/Regulations/Issuances/2025/M-2025-031.pdf

These references are starting points, not a commitment to integrate every service.
