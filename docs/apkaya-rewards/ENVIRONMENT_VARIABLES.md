# Environment Variable Registry

**Status:** Registry for the current API/web implementation and planned integrations. Some provider variables remain future configuration; each implemented variable is documented below.

## Naming and loading

- Use `.env.example` for names, safe defaults and blank placeholders only.
- Local values belong in ignored `.env` files or a local secret manager.
- Staging and production values belong in the hosting platform's encrypted environment/secret store.
- Validate configuration at process startup with a typed schema. Fail fast for missing required values; do not silently use production defaults.
- Never expose server secrets through Vite's `VITE_*` prefix. Every Vite-prefixed variable is bundled for client visibility.
- Keep distinct values for development, test, staging and production.

## Core application

| Variable | Consumer | Secret? | Required when | Notes |
|---|---|---:|---|---|
| `NODE_ENV` | Web/API | No | Always | development/test/production |
| `APP_ENV` | API/workers | No | Always | local/staging/production |
| `APP_BASE_URL` | API | No | Planned integrations | Canonical public URL |
| `WEB_ORIGIN` | API | No | Account email links and browser CORS | Required in production; exact public web origin |
| `WEB_BASE_URL` | API | No | Auth/email links | Frontend origin |
| `API_BASE_URL` | Web | No | API integration | Public API origin; never contains credentials |
| `PORT` | API | No | API runtime | Hosting platform may supply this |
| `LOG_LEVEL` | API/workers | No | Always | Never enable verbose secret logging |
| `CORS_ALLOWED_ORIGINS` | API | No | Browser API | Explicit comma-separated origins; no wildcard with credentials |

## Database, cache and jobs

| Variable | Consumer | Secret? | Required when | Notes |
|---|---|---:|---|---|
| `DATABASE_URL` | API/migrations | Yes | PostgreSQL enabled | TLS required in hosted environments; least-privilege DB user |
| `DATABASE_DIRECT_URL` | Migrations | Yes | If pooler requires direct connection | Optional; document platform-specific semantics |
| `REDIS_URL` | API/workers | Yes | Redis features enabled | Use TLS/ACL where supported |
| `QUEUE_PREFIX` | Workers | No | Queue enabled | Isolate environments |

## Authentication and email/phone

| Variable | Consumer | Secret? | Required when | Notes |
|---|---|---:|---|---|
| `AUTH_SESSION_SECRET` | API | Yes | Session signing | High entropy; rotate with session invalidation plan |
| `AUTH_REFRESH_TOKEN_PEPPER` | API | Yes | Refresh token hashing | Never reuse password pepper |
| `PASSWORD_RESET_TOKEN_TTL_SECONDS` | API | No | Recovery enabled | Bounded lifetime |
| `EMAIL_PROVIDER` | API | No | Email enabled | Selected adapter name |
| `EMAIL_PROVIDER_API_KEY` | API | Yes | Email provider enabled | Server-only |
| `EMAIL_FROM_ADDRESS` | API | No | Email enabled | Verified sender |
| `SMS_PROVIDER` | API | No | SMS enabled | Selected adapter name |
| `TWILIO_ACCOUNT_SID` | API | Yes | Twilio selected | Server-only |
| `TWILIO_API_KEY_SID` | API | Yes | Twilio selected | Server-only |
| `TWILIO_API_KEY_SECRET` | API | Yes | Twilio selected | Server-only |
| `TWILIO_VERIFY_SERVICE_SID` | API | Yes | Verify selected | Treat as configuration credential |

## Provider adapters (disabled unless approved)

| Variable | Consumer | Secret? | Required when | Notes |
|---|---|---:|---|---|
| `PAYMENTS_PROVIDER` | API | No | Payment adapter enabled | No default provider |
| `XENDIT_SECRET_KEY` | API | Yes | Xendit sandbox/live adapter | Keep test/live separate |
| `XENDIT_WEBHOOK_TOKEN` | API | Yes | Relevant Xendit webhook product | Confirm exact current verification method |
| `TURNSTILE_SITE_KEY` | Web | Public | Turnstile enabled | Explicitly client-safe |
| `TURNSTILE_SECRET_KEY` | API | Yes | Turnstile enabled | Siteverify server validation |
| `SENTRY_DSN` | Web/API | Public ingestion identifier | Sentry enabled | Scrub events; not a private admin token |
| `POSTHOG_PROJECT_TOKEN` | Web | Public | Analytics enabled | Consent-aware event capture |
| `POSTHOG_PERSONAL_API_KEY` | Server scripts only | Yes | Private API use | Prefer scoped project secret if supported |
| `FCM_PROJECT_ID` | API | No | Push enabled | Firebase project metadata |
| `FCM_SERVICE_ACCOUNT_JSON` | API | Yes | Only if workload identity unavailable | Prefer cloud workload identity |
| `APNS_AUTH_KEY` | Push service | Yes | iOS push enabled | Store securely; never in mobile app |

## Storage and blockchain (future only)

| Variable | Consumer | Secret? | Required when | Notes |
|---|---|---:|---|---|
| `OBJECT_STORAGE_BUCKET` | API/workers | No | Uploads enabled | Private bucket |
| `OBJECT_STORAGE_REGION` | API/workers | No | Uploads enabled | Approved region |
| `OBJECT_STORAGE_ENDPOINT` | API/workers | No | S3-compatible provider | Optional |
| `OBJECT_STORAGE_ACCESS_KEY_ID` | API/workers | Yes | Only if workload identity unavailable | Scope to one bucket |
| `OBJECT_STORAGE_SECRET_ACCESS_KEY` | API/workers | Yes | Only if workload identity unavailable | Rotate |
| `BLOCKCHAIN_RPC_ETHEREUM` | API worker | Yes if authenticated | Ethereum adapter enabled | Never in browser |
| `BLOCKCHAIN_RPC_BASE` | API worker | Yes if authenticated | Base adapter enabled | Never in browser |
| `BLOCKCHAIN_RPC_SOLANA` | API worker | Yes if authenticated | Solana adapter enabled | Never in browser |
| `WALLET_SIGNER_PROVIDER` | Signing service | No | Signing approved | Provider selection required |
| `KMS_KEY_REFERENCE` | Signing service | No | KMS signing approved | Reference only; no key material |
| `CHAIN_ENVIRONMENT` | API worker | No | Blockchain enabled | Testnet/mainnet guard |

## Operational and CI

| Variable | Consumer | Secret? | Required when | Notes |
|---|---|---:|---|---|
| `SENTRY_AUTH_TOKEN` | CI | Yes | Release/source-map upload | CI-only, restricted scope |
| `GITHUB_TOKEN` | GitHub Actions | Yes (platform-managed) | CI | Use least-privilege workflow permissions |
| `DEPLOYMENT_ENVIRONMENT` | CI | No | Deploy workflow | Staging/production |
| `BACKUP_ENCRYPTION_KEY_REFERENCE` | Backup process | No | Encrypted backups | Reference to managed key |

## Example placeholder file

The repository's eventual `.env.example` should contain only placeholders, for example:

```dotenv
APP_ENV=local
APP_BASE_URL=http://localhost:5173
WEB_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:3000
PORT=3000
LOG_LEVEL=debug
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/apkaya_dev
AUTH_SESSION_SECRET=REPLACE_WITH_LOCAL_RANDOM_SECRET
EMAIL_PROVIDER=
EMAIL_PROVIDER_API_KEY=
PAYMENTS_PROVIDER=
XENDIT_SECRET_KEY=
SENTRY_DSN=
POSTHOG_PROJECT_TOKEN=
```

Do not copy this example into production unchanged. Never commit a populated `.env` file. The API must reject missing production secrets and unsafe origins at startup.

## Account email delivery variables

| Variable | Purpose | Production requirement |
|---|---|---|
| `SMTP_HOST` | SMTP server hostname | Required |
| `SMTP_PORT` | SMTP server port (default 587) | Required |
| `SMTP_SECURE` | Use TLS-secure SMTP connection | Set according to provider |
| `SMTP_USER` | SMTP authentication username | Required |
| `SMTP_PASS` | SMTP authentication password | Required; secret |
| `EMAIL_FROM` | Verified sender address/name | Required |

The API logs one-time verification and reset links only when running in development with no SMTP host configured. Production startup requires SMTP credentials and sender configuration. Keep SMTP credentials in the deployment secret manager, never in Git.

## Browser session cookie and origin deployment notes

No additional secret is required for the current browser refresh-token cookie. The API uses the existing `WEB_ORIGIN` setting for CORS and strict Origin validation. Production must use HTTPS; refresh cookies are Secure, HttpOnly and SameSite=None. Prefer hosting the web app and API on the same registrable site (for example, separate app/api subdomains) to reduce third-party-cookie restrictions. Configure the exact web origin, including scheme and port where applicable; do not use wildcard origins with credentialed requests.
