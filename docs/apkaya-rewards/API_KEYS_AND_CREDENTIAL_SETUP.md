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

### Xendit — prospective payment integration

**Status:** Candidate only. Do not activate money movement until written approval for ApkayA's exact merchant entity, business model, countries, payment methods, and payout activity.

1. Create or access the merchant account through the official [Xendit site](https://www.xendit.co/).
2. Use the dashboard's Test Mode for development.
3. Open **Settings → Developers → API Keys** (dashboard labels may change).
4. Generate a test secret key with only the required product permissions. Do not grant payout/write permissions unless the specific sandbox test requires them.
5. Store it in the local secret store under a name such as `XENDIT_SECRET_KEY`; never in `apps/web`.
6. Configure webhook verification according to the current Xendit product documentation; do not assume all Xendit products use the same webhook mechanism.
7. Test signature verification, duplicate events, delayed events, failed payments, refunds and reconciliation using test fixtures.
8. Live credentials are a separate approval gate. Activate only channels confirmed in the dashboard and contract.

Official references: [API keys](https://docs.xendit.co/docs/api-keys), [quick setup](https://docs.xendit.co/apidocs/quick-setup), [payment integration checklist](https://docs.xendit.co/docs/payments-integration-setup).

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

**Never ask a developer to paste a real secret into ChatGPT or a GitHub issue.** Ask them to confirm only that the secret was configured and validated.
