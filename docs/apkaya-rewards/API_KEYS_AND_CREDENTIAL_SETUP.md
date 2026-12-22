# API Keys and Provider Credential Setup

**Purpose:** Give developers a safe, repeatable way to obtain and configure credentials. This is a setup guide, not evidence that any provider has approved ApkayA Rewards.

## Golden rules

- Never send API secrets in chat, email, screenshots, issue comments, Git commits, frontend source, mobile bundles, logs, analytics, or support tickets.
- Never paste a production secret into a local development environment unless the task explicitly requires it and the secret owner authorizes it.
- Use separate credentials for local development, staging, and production. Prefer separate provider projects/accounts where supported.
- Create one credential per service/environment/use case. Grant minimum scopes and read/write permissions required.
- Store secret values in an approved secrets manager. The app database stores only a secret reference and non-sensitive metadata.
- Public keys are public only when the provider explicitly documents them as client-safe. A variable named `NEXT_PUBLIC_*`, `VITE_*`, or similar is exposed to the browser.
- Rotate immediately after suspected exposure; revoke old credentials after verifying the replacement.
- The credential owner records creation date, environment, scope, owner, rotation date, and revocation status. Never record the secret value itself.

## Credential setup cards

### Xendit — existing Test/Demo account; production not approved

**Known account state:** The project owner reports an existing Demo/Test account. The supplied activation emails say the merchant application was declined during KYC review because some business proof / website / app documents or details were invalid or did not meet requirements. The second email says the decision is final and cannot be appealed. This is not proof that website absence alone caused the rejection.

**Use Test Mode only while building ApkayA Rewards.** Xendit documentation says Test Mode uses simulated transactions; these do not hit bank networks. Test credentials and Live credentials are separate. Test access is not live merchant approval.

1. Sign in to the existing Xendit Dashboard and explicitly select **Test Mode**.
2. Open **Settings → Developers → API Keys** (the dashboard labels may change).
3. Generate a test secret key for the exact API product being integrated. Select the minimum required permissions; do not enable unrelated products or money-out permissions.
4. Copy the key once into a local secret manager or approved environment file that is ignored by Git. Never send the key in chat or commit it.
5. Configure the relevant webhook endpoint and verification mechanism according to the exact Xendit product documentation. Xendit products may have different webhook topics and verification details.
6. Test success, failure, expiry, duplicate callbacks, delayed callbacks, refunds where supported, and reconciliation using synthetic/test transactions.
7. Keep all live-mode features disabled in application configuration. Do not ask users to deposit real funds through this account.

**Production activation is blocked.** Do not generate or use live credentials, claim Xendit is an active payment partner, or process customer money unless Xendit explicitly approves the exact business and enables the required live payment channels. Do not open another account or change submitted facts to evade the existing decision. If the business later has a complete, truthful website/app and supporting documents, first ask Xendit Philippines support whether a new application for the same legal business is allowed and what evidence they require. Their general help article describes possible re-registration, but that does not override the specific final-decision email supplied by the owner.

**Website/app readiness checklist before any future merchant review:**
- Public, working website and/or accessible app that accurately describes the actual service.
- Consistent legal business name, ownership, address and contact information across application, documents and site.
- Clear product functionality and real screenshots/demo access; no broken pages or placeholder claims.
- Terms of Service, Privacy Policy, contact/support and complaint process.
- Transparent fees, payment, refund, cancellation and withdrawal terms where applicable.
- Accurate explanation of rewards, wallet, mining and APKYA; no guaranteed income, investment return or misleading token claims.
- Clear description of what is simulated versus real and which features are not yet available.
- Business registration, licenses and identity documents required for the chosen entity and business activity.

This checklist is preparation, not a guarantee of approval. Xendit makes the final eligibility decision.

Official references: [account setup and verification](https://docs.xendit.co/docs/create-account), [API keys](https://docs.xendit.co/docs/api-keys), [quick setup](https://docs.xendit.co/apidocs/quick-setup), [payment integration checklist](https://docs.xendit.co/docs/payments-integration-setup), [Test/Development Mode](https://help.xendit.co/hc/en-us/articles/360025424692-What-can-I-do-in-Test-Development-Mode), [rejected application guidance](https://help.xendit.co/hc/en-us/articles/4801728966553-Why-my-application-was-rejected-What-to-do-next).

### Twilio Verify — prospective identity channel

**Status:** Candidate only; choose only if SMS/voice verification is needed and supported for launch markets.

1. Create an account at [Twilio](https://www.twilio.com/).
2. Create a Verify Service in the Console.
3. Create a scoped API key in **Console → Settings / Account management → API keys & tokens**.
4. Store the API key SID, API key secret and Account SID as server-only secrets.
5. Configure allowed channels, sender requirements, geographic permissions, spend limits and fraud controls.
6. Test delivery, invalid codes, expiry, resend throttling, abuse, and account recovery.
7. Never log OTP values or use SMS OTP as the sole protection for privileged administrators.

References: [Create API keys](https://www.twilio.com/docs/iam/api-keys/keys-in-console), [Verify API](https://www.twilio.com/docs/verify/api).

### Resend / Amazon SES — email provider (vendor not selected)

Before selecting, compare deliverability, region, pricing, suppression handling, data processing terms and support.
- Resend: create an account, verify a sending domain, configure SPF/DKIM/DMARC, create a server API key with minimum access, and store it as `EMAIL_PROVIDER_API_KEY`.
- Amazon SES: verify domain/identity, request production access where required, create a workload IAM identity with narrowly scoped SES send permissions, and use the AWS SDK credential chain/role rather than long-lived keys where possible.
- Configure bounce/complaint handling and suppression lists before sending user notifications.
- Do not send passwords or authentication codes in ordinary email.

### Cloudflare Turnstile — prospective bot protection

1. Create a Cloudflare account and register the site in Turnstile.
2. Add the site hostname(s) and select the correct widget mode.
3. Put the site key in the frontend configuration only; put the secret key in the backend secret store.
4. Backend must validate the token with Cloudflare's Siteverify endpoint. A client-side widget alone does not protect an endpoint.
5. Test missing, expired, replayed and invalid tokens.
6. Current official pricing lists a Free plan with up to 20 widgets and unlimited challenge/verification requests; verify current limits before launch.

Reference: [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/).

### Google AdMob — future mobile ads

1. Create the publisher account and register the actual Android/iOS app in AdMob when the app identity is ready.
2. Create ad units only for the formats actually implemented.
3. During development, use Google's official demo ad unit IDs or register test devices. Never click live ads for testing.
4. Demo rewarded ad unit for Android: `ca-app-pub-3940256099942544/5224354917`. This is Google's public test ID, not a production placement or a key.
5. Use test mode until release approval and policy review are complete.
6. Verify reward eligibility. Google-served rewarded ads cannot grant direct monetary items such as cash, cryptocurrency or gift cards; reward types must comply with the non-transferability rules.
7. Treat AdMob App ID and ad unit IDs as configuration identifiers, not server API secrets. Do not put publisher API credentials in the client.

References: [AdMob test ads](https://developers.google.com/admob/android/test-ads), [rewarded ad policy](https://support.google.com/admob/answer/7313578).

### Binance Spot Testnet — trading sandbox only

1. Open the official Binance Spot Test Network (not the live Binance API Management page).
2. Sign in and create a Test Network API key/secret.
3. Use only the documented testnet REST/WebSocket base URLs.
4. Testnet balances are virtual and cannot be transferred to/from the network.
5. Use separate test credentials for the test adapter. Do not reuse live credentials.
6. For any future live user-connected account, create a separate key with the minimum required permissions; keep withdrawals disabled, use IP restrictions where supported, and require user consent and legal/provider approval.
7. Never paste an exchange key into a prompt or issue. Never let the AI model access credentials directly.

References: [Spot Testnet general information](https://developers.binance.me/en/docs/products/spot/testnet/general-info), [Spot Testnet REST API](https://developers.binance.me/en/docs/products/spot/testnet/rest-api).

### WalletConnect — user-controlled wallet connection candidate

1. Create a project in [WalletConnect Cloud](https://cloud.walletconnect.com/).
2. Copy the Project ID and configure allowed origins/domains.
3. A Project ID is an app identifier, not a wallet private key or signing secret; it may be used in client configuration.
4. Do not request users' seed phrases/private keys. The user's wallet must present and approve transaction details.
5. Current free quota/pricing was not conclusively verified; check the live dashboard and terms before adopting it.

### Coinbase Developer Platform — wallet infrastructure candidate

1. Create a CDP project in the official developer portal.
2. Create scoped API credentials for the specific wallet product and environment.
3. Store API key secret material in the backend secret manager only.
4. Distinguish user-controlled non-custodial wallets from developer-controlled server wallets; they have different trust and legal implications.
5. Verify current product pricing, country availability and terms. Do not assume every wallet product is free.

References: [CDP overview](https://docs.cdp.coinbase.com/get-started/overview), [non-custodial wallets](https://docs.cdp.coinbase.com/wallets/non-custodial-wallets/overview).

### Sentry — prospective error monitoring

1. Create an organization and separate projects for web and API.
2. Copy each project's DSN from **Project → Client Keys (DSN)**.
3. DSNs are ingestion identifiers and may be embedded in client apps; they are not admin API credentials. Keep auth tokens/private API keys server-side.
4. Configure environment/release tags and scrub PII, credentials, authorization headers, payment data and user secrets before sending events.
5. Set alert routing, retention, access roles and deletion policy.

### PostHog — prospective product analytics

1. Create a project and select the appropriate hosting region.
2. Copy the project token from Project settings / Project variables.
3. The project token is intended for client event capture; do not confuse it with a private API key.
4. Use a separate scoped secret only for server-side private API operations that require it.
5. Define an event allowlist, consent behavior, retention, IP masking and PII suppression before SDK rollout.

### QuickNode / other RPC provider — future blockchain integration

1. Create a provider account only after the chain and use case are approved.
2. Create a separate endpoint per network and environment (testnet versus mainnet).
3. Store the full endpoint URL/token as a backend secret. Do not put authenticated RPC URLs in browser code.
4. Apply endpoint access restrictions and quotas; monitor request usage and rotate exposed tokens.
5. Read-only RPC does not provide safe custody or transaction signing. Signing must use a separately approved key-management/custody design.

Reference: [QuickNode Ethereum quickstart](https://www.quicknode.com/docs/ethereum/quickstart).

## Credential inventory template

Track metadata in the internal credential register, never secret values:

| Field | Example |
|---|---|
| Credential ID | `cred-xendit-test-payments` |
| Provider / service | Xendit |
| Environment | Test |
| Used by | API payments adapter |
| Secret manager reference | `secret/apkaya/test/xendit/payments` |
| Scope | Minimum sandbox payment permissions |
| Owner | Named role/person |
| Created / reviewed / rotate by | Dates |
| Last validation | Test result and date |
| Status | Candidate / Active / Revoked |

## Incident response for exposed credentials

1. Disable the affected integration with a feature flag if necessary.
2. Revoke the credential at the provider immediately.
3. Create a replacement with the same or narrower scope.
4. Update the secret manager and redeploy/reload safely.
5. Inspect provider logs, application logs and billing for unauthorized use.
6. Preserve incident evidence without copying the exposed value.
7. Record root cause, affected environments and corrective actions.
8. Add automated secret scanning and prevent the same class of leak.

**Never ask a developer to paste a real secret into ChatGPT or a GitHub issue.**
