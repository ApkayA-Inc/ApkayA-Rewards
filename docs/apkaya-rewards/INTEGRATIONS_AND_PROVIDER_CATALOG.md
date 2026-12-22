# External Integrations and Provider Catalog

**Status:** Planning register. No provider in this document is approved, contracted, or production-connected unless the status column says so. Recheck vendor terms, country coverage, fees, and API versions before implementation.

## Provider selection rules

1. Product/legal owner defines the exact activity, country, entity, funds flow, and customer promise before a provider is selected.
2. Engineering verifies API capability, sandbox access, webhook security, idempotency, reconciliation, service limits, data residency, and operational support.
3. Finance verifies settlement, fees, reserves, refunds, disputes, payout restrictions, and reconciliation exports.
4. Compliance obtains written confirmation that the provider permits ApkayA's actual business model. A provider account or API key is not approval.
5. Record the decision, contract owner, environment, production approval, and review date in this file.

## Integration inventory

| Capability | Candidate / reference | Intended use | Current status | Credentials / dependency |
|---|---|---|---|---|
| Payment collection and payouts | Xendit | Prospective PH/SEA payment adapter; methods depend on account, country, merchant review and written approval | **Test/Demo account available. Live merchant activation declined during KYC review.** Not production-approved. | Test secret key for sandbox only; webhook verification config. Live keys/channels unavailable until independently approved |
| Email delivery | Resend, Amazon SES, or another reviewed provider | Verification, recovery, receipts, security notices | Vendor not selected | Server-side API key; verified sending domain and DNS |
| SMS / phone verification | Twilio Verify or an approved regional provider | OTP or verification only where required | Vendor not selected | Account/project identifiers, API key/secret, Verify service ID; sender/channel approval |
| Bot protection | Cloudflare Turnstile or equivalent | Protect registration, login, recovery and public forms | Candidate only | Public site key and server-side secret |
| Error monitoring | Sentry or equivalent | Frontend/backend exception reporting | Candidate only | Client DSN (public ingest identifier) and optional server auth token |
| Product analytics | PostHog or equivalent | Privacy-reviewed product events and funnels | Candidate only; consent review required | Public project token; separate server secret only for private API operations |
| Push notifications | Firebase Cloud Messaging / APNs | Mobile push after mobile release | Later phase | Firebase project config; server credential/service identity; APNs key/cert |
| Database | Managed PostgreSQL | Transactional system of record | Technology proposed; vendor unselected | Connection URL, TLS settings, restricted DB roles |
| Cache / job queue | Redis-compatible managed service | Rate limits, ephemeral coordination, background work | Optional; justify before adoption | Private connection URL and ACL credentials |
| Object storage | S3-compatible private bucket or cloud equivalent | Private uploads, game assets, exports, evidence | Vendor unselected | Workload identity or scoped access keys; bucket and region |
| Secrets / encryption | AWS Secrets Manager + KMS, GCP Secret Manager, Vault or equivalent | Runtime secrets, encryption keys and rotation | Vendor unselected | Workload identity / IAM role; do not put master credentials in app |
| Hosting / CDN / WAF | Vercel for web or reviewed cloud/container platform | Web delivery, API hosting, edge protection | Not selected for production | Project/team access, deployment token only in CI if needed |
| Blockchain RPC | QuickNode, Alchemy, or self-operated nodes | Read-only chain data and transaction broadcast through approved signing path | Future / unselected | Per-network endpoint URL and secret token; backend only |
| Wallet connection | WalletConnect or chain-specific standard | Optional non-custodial wallet connection | Future / unselected | Project ID and approved origin configuration |
| Smart contract tooling | Foundry / Hardhat and audited libraries | Test/deploy/verify APKYA contracts if approved | Future / not authorized for mainnet | Testnet deployer held securely; production signing via approved multisig/KMS/custody |
| Ad / offer networks | Provider-by-provider review | Sponsored offers or opt-in ad rewards | None approved | Publisher/app IDs, callback secrets, placement IDs; provider policy review |
| Identity/KYC/sanctions | Licensed/approved vendor selected by jurisdiction | Verification and risk screening if required | No vendor selected | API credentials, hosted flow config, data-processing agreement |
| Customer support | Ticketing provider or internal tool | Support requests, disputes and account cases | Not selected | OAuth/API credentials, role scopes and retention policy |

## Xendit account status and project approach

The project owner supplied two Xendit activation emails. They state that:
- The merchant activation request was declined during KYC review.
- Xendit identified invalid or non-compliant documents/details in the business proof, website or app.
- The second notice states that the decision is final and cannot be appealed.
- The project owner currently retains access to a Demo/Test account.

The emails do **not** establish that the absence of a live website was the sole reason. Treat the reason as a business-verification rejection, not a confirmed single-issue website rejection.

**Approved project use for now:** use the existing Test/Demo environment for integration development, simulated payment flows, webhook handling, failure scenarios and reconciliation tests. Test-mode transactions do not move real money or reach banking networks. Do not represent this as merchant approval or production readiness.

**Production restriction:** no live Xendit transactions, deposits, payouts or customer funds until the merchant has valid written production approval, the applicable channels are enabled, and the exact ApkayA business model is accepted. Do not create another account or submit altered details to bypass the prior decision. If the business later materially changes or the website/app is complete, obtain written guidance from Xendit Philippines support about whether a new application is permitted and what evidence is required; the previous notice says the original decision is final.

The website/app work should make the real business transparent: legal business identity, contact/support details, accurate product description, clear user journey, terms, privacy notice, fees and refund/withdrawal rules where relevant, and no misleading claims about rewards, mining or token returns. Only publish claims that are true and supported.

## Integration maturity states

Use only these states: **Not evaluated → Candidate → Technical review → Legal/commercial review → Sandbox configured → Sandbox verified → Production approved → Production active → Suspended / Retired**.

A provider must not be shown as available to users until its capability is enabled in server-side configuration for the user's country and account state.

## Adapter requirements

Every external provider adapter must define:
- Supported operations and countries, currencies, limits, fees and settlement behavior.
- Test/live environment separation and credential references.
- Request/response schema validation and stable internal status mapping.
- Idempotency behavior and duplicate/replay handling.
- Webhook authentication, timestamp/replay policy, durable inbox and retry handling.
- Reconciliation source, export format, exception process and support escalation.
- Timeout, retry, circuit-breaker and provider-outage behavior.
- Data fields sent, lawful purpose, retention, subprocessors and deletion process.
- Automated contract tests using synthetic fixtures.

## Provider decision record

For each selected provider, append: decision ID, exact legal entity and product, permitted use case confirmed in writing, countries, currencies, contract link, sandbox date, production approval date, credential owner, webhook owner, finance owner, support escalation, fees/settlement, data processing terms, and next review date.

## Official developer references

- [Xendit account setup and business verification](https://docs.xendit.co/docs/create-account)
- [Xendit API keys](https://docs.xendit.co/docs/api-keys)
- [Xendit quick setup](https://docs.xendit.co/apidocs/quick-setup)
- [Xendit payment integration pre-checklist](https://docs.xendit.co/docs/payments-integration-setup)
- [Xendit rejected application guidance](https://help.xendit.co/hc/en-us/articles/4801728966553-Why-my-application-was-rejected-What-to-do-next)
- [Xendit Test/Development Mode](https://help.xendit.co/hc/en-us/articles/360025424692-What-can-I-do-in-Test-Development-Mode)
- [Twilio API keys](https://www.twilio.com/docs/iam/api-keys)
- [Twilio Verify API](https://www.twilio.com/docs/verify/api)
- [PostHog API overview](https://posthog.com/docs/api)
- [Sentry organization setup](https://docs.sentry.io/organization/getting-started/)
- [QuickNode Ethereum quickstart](https://www.quicknode.com/docs/ethereum/quickstart)

These links are starting references, not a recommendation to enable every service.
