# ApkayA Rewards API

NestJS API foundation for the ApkayA Rewards monorepo.

## Requirements
- Node.js 22+
- npm 10+
- Docker Desktop or PostgreSQL 16+

## Local setup
1. From repository root run `npm install`.
2. Copy `apps/api/.env.example` to `apps/api/.env`. The API workspace starts with `apps/api` as its working directory, so Nest loads `.env` from that folder.
3. Set a local PostgreSQL `DATABASE_URL` and a random `JWT_ACCESS_SECRET` of at least 32 characters.
4. Start PostgreSQL: `docker compose up -d postgres`.
5. Generate Prisma Client: `npm run db:generate`.
6. Apply the checked-in migration: `npm run prisma:deploy --workspace apps/api`.
7. Start the API: `npm run dev:api`.

Health: `GET http://localhost:4000/api/v1/health`.

## Identity and session endpoints

- `POST /api/v1/auth/register` — creates an unverified account and sends an email verification link; does not issue an access token.
- `POST /api/v1/auth/verify-email` — consumes a single-use verification token.
- `POST /api/v1/auth/resend-verification` — requests a new verification link with a generic response.
- `POST /api/v1/auth/login` — signs in verified users, returns a short-lived access token and sets an HttpOnly refresh cookie.
- `POST /api/v1/auth/refresh` — rotates the HttpOnly refresh cookie and returns a new access token.
- `POST /api/v1/auth/logout` — revokes the current device session and clears its cookie.
- `POST /api/v1/auth/logout-all` — revokes all active device sessions.
- `GET /api/v1/auth/sessions` — lists active device sessions for the authenticated account.
- `DELETE /api/v1/auth/sessions/:sessionId` — revokes one account-owned device session.
- `POST /api/v1/auth/forgot-password` and `POST /api/v1/auth/reset-password` — request and consume one-time password reset links.
- `GET /api/v1/auth/me` — authenticated profile; requires `Authorization: Bearer <token>`.

Example registration body:

```json
{"email":"demo@example.com","password":"ChangeThisPassword123!","displayName":"Demo Explorer"}
```

## Security boundary

This is a development implementation foundation, not production-ready identity. Access JWTs are short-lived and stored in React memory; refresh tokens are opaque, single-use, stored only as SHA-256 hashes and delivered to browsers only through HttpOnly cookies. Password reset revokes all device sessions. Remaining work includes MFA, email-change verification, native mobile Keychain/Keystore token transport, expired-session cleanup, security monitoring, admin bootstrap procedures and automated security/integration tests. Never use real customer data or production secrets in local development.

## Rewards endpoints

All rewards endpoints require `Authorization: Bearer <access-token>`.

- `GET /api/v1/rewards/me` — returns the authenticated user's non-redeemable points balance, active missions for the current UTC period, and the latest reward-ledger entries.
- `POST /api/v1/rewards/check-in` — completes the configured daily check-in once per UTC day. Repeated requests are idempotent and do not create extra progress.
- `POST /api/v1/rewards/missions/:missionId/claim` — claims a completed mission once. The server updates the points account and immutable reward ledger in one database transaction.

Points and all ledger amounts are serialized as decimal strings to avoid JavaScript integer precision loss. The current seed mission awards 10 non-redeemable points per UTC day. A check-in completes the mission; the user must then claim it.

## Rewards safety boundary

The current rewards account is a closed-loop, non-transferable, non-redeemable points balance. It is not a wallet, fiat balance, crypto asset, token, deposit, or cash-out entitlement. No client-supplied reward amount is accepted. Only the server-controlled daily check-in trigger is enabled; ad, referral, profile-completion and paper-trading triggers are reserved for separately verified integrations. Mission administration, fraud review, campaign budgets and support adjustments are not implemented yet.

## Admin mission and audit endpoints

These routes require a valid access token whose current database role is `ADMIN` or `SUPER_ADMIN`.

- `GET /api/v1/admin/missions` — list mission definitions, including paused and ended missions.
- `POST /api/v1/admin/missions` — create a mission. Requires a reason and validates the slug, cadence, trigger, target, positive integer reward and optional active window.
- `PATCH /api/v1/admin/missions/:missionId` — update mission configuration or pause/end it. Requires a reason; before/after snapshots are written to the audit log.
- `GET /api/v1/admin/audit?limit=50&cursor=<id>` — read the newest admin audit records with cursor pagination.

The React Admin tab exposes the currently supported daily check-in mission workflow. The API rejects other trigger types until a trusted event verifier exists.

There is intentionally no public role-elevation or default administrator account. A trusted repository/database operator must provision the first administrator out of band after verifying ownership. Never add a self-service role change endpoint. Mission deletion is not exposed; pause or end missions so historical records remain referentially intact.

## Paper-trading endpoints

All routes require an authenticated user access token.

- `GET /api/v1/paper-trading/market` — lists enabled synthetic demonstration instruments and their reference prices.
- `GET /api/v1/paper-trading/me` — creates/returns the user's isolated simulated USD account, positions and recent fills.
- `POST /api/v1/paper-trading/orders` — submits a simulated market buy or sell.

Order body:
```json
{
  "idempotencyKey": "client-generated-unique-key",
  "instrumentId": "paper_btc_usd",
  "side": "BUY",
  "quantity": "0.001"
}
```

The simulator allocates 10,000 virtual USD per user. It supports BTC/USD, ETH/USD and SOL/USD using fixed synthetic reference prices, market orders only, no leverage and no short selling. Risk limits are 1,000 simulated USD per order and 20 orders per UTC day. Simulation assumptions are 10 bps fee, 10 bps spread and 5 bps slippage. Prices, fills, balances and P&L are synthetic and have no real monetary value. The order and cash ledger records are immutable; order idempotency keys are bound to the original order payload.

The current simulator does not connect to an exchange, does not use live market data, does not support partial fills, limit/stop orders or AI execution, and cannot deposit, withdraw or transfer funds.

## User profile endpoints

- `GET /api/v1/users/me` — returns the authenticated user's profile.
- `PATCH /api/v1/users/me` — updates the authenticated user's display name only.

The endpoint derives the user ID from the verified access token. Users cannot change their email, role, account status or verification state through this API. Email changes and multi-factor authentication remain separate identity workflows and are not enabled yet.


## Virtual mining simulation

Authenticated endpoints:

- `GET /api/v1/virtual-mining/me` — returns the current account's simulated balance, active session and recent accrual ledger.
- `POST /api/v1/virtual-mining/start` — starts one active simulation session for the account.
- `POST /api/v1/virtual-mining/stop` — accrues elapsed output and stops the active session.

The simulation accrues one `SIMULATED_CREDIT` per hour at a fixed demonstration rate. Accrual is calculated by the API from elapsed UTC server time and recorded in an append-only ledger using integer micro-units. A partial unique PostgreSQL index prevents more than one active session per user. Start and stop are safe to retry: repeated start returns the active session, and repeated stop returns the already-stopped session. Requests are authenticated and rate-limited.

These credits are not APKYA tokens, blockchain assets, redeemable rewards, money or proof of real mining. Hashrate is a demonstration label only. There is no mining hardware, blockchain RPC, pool, token contract, wallet or payout integration.

## Account verification and password recovery

- `POST /api/v1/auth/register` creates an unverified account and sends a verification link. Registration does not issue an access token.
- `POST /api/v1/auth/verify-email` consumes a one-time verification token.
- `POST /api/v1/auth/resend-verification` requests a new verification email.
- `POST /api/v1/auth/login` requires a verified email address.
- `POST /api/v1/auth/forgot-password` requests a password reset link. The response is generic to avoid revealing whether an email is registered.
- `POST /api/v1/auth/reset-password` consumes a one-time reset token and updates the password.

Verification tokens expire after 24 hours; password-reset tokens expire after 60 minutes. New and reset passwords must be at least 12 characters and no more than 72 UTF-8 bytes, matching bcrypt's input limit. Only SHA-256 token hashes are stored in PostgreSQL. Tokens are single-use and previous unused tokens are invalidated when a new link is requested. Password reset increments the user's token version and revokes every active device session and refresh token, immediately invalidating previously issued access tokens on their next request.

### Outbound email configuration

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` and `EMAIL_FROM`. Production startup refuses to proceed without a production `WEB_ORIGIN`, SMTP host, username, password and sender address. In development only, when SMTP is not configured, the API writes verification/reset links to its server log; it never returns raw tokens in API responses. Do not use development email logging in production.

## Secure sessions and refresh-token rotation

Successful sign-in creates a server-side device session and returns a short-lived access token. The refresh token is never returned in JSON: it is set as an HttpOnly cookie named `apkaya_refresh` scoped to `/api/v1/auth`. In production the cookie is `Secure; HttpOnly; SameSite=None`; browser refresh and logout requests must include the configured `Origin`, which is checked against `WEB_ORIGIN`. Use HTTPS in production. Deploy the web app and API on the same site where possible; cross-site cookie policies may block third-party cookies even when `SameSite=None` is set.

- `POST /api/v1/auth/refresh` — rotates the refresh token and returns a new short-lived access token.
- `POST /api/v1/auth/logout` — revokes the session represented by the refresh cookie.
- `POST /api/v1/auth/logout-all` — revokes all active sessions for the authenticated user.
- `GET /api/v1/auth/sessions` — lists active device sessions for the authenticated user.
- `DELETE /api/v1/auth/sessions/:sessionId` — revokes one of the authenticated user's sessions.

Refresh tokens are random, opaque values; only SHA-256 hashes are stored. Each refresh token is single-use. Reuse of a consumed token revokes the entire device session and all its refresh tokens. Access JWTs contain a session identifier, and the JWT strategy checks that the session remains active on every protected request. Password reset increments the user token version and revokes all active session and refresh-token records in the same transaction. The browser keeps access tokens in React memory only; startup restoration and 401 retries use the HttpOnly refresh cookie. The frontend serializes refresh requests within a tab and across tabs where the Web Locks API is available.

The current browser session model has a fixed 30-day absolute lifetime. Refresh rotation does not extend that expiry. Device metadata is based on the User-Agent header; IP addresses are not stored. Expired session/token cleanup and native mobile secure-storage flows are future work. Do not expose refresh tokens to browser JavaScript or place them in localStorage/sessionStorage.

## Automated API unit tests

After building the monorepo from the repository root, run the API security unit tests with:

```bash
npm test --workspace apps/api
```

The current Node test-runner suite covers server-side session creation, refresh-token rotation, replay detection and password-reset session revocation. PostgreSQL integration tests, browser cookie/CSRF tests and full end-to-end tests remain required before production release.


## Administrator user management

All routes below require a valid access token and an `ADMIN` or `SUPER_ADMIN` role, checked by the API against the current database-backed identity.

- `GET /api/v1/admin/users` — search by email, display name or ID; filter by status/role; cursor pagination (`limit` 1–100).
- `GET /api/v1/admin/users/:userId` — account profile and recent device-session metadata.
- `POST /api/v1/admin/users/:userId/suspend` — suspend an active account.
- `POST /api/v1/admin/users/:userId/reactivate` — reactivate a suspended account.
- `POST /api/v1/admin/users/:userId/close` — close an account (SUPER_ADMIN only).
- `PATCH /api/v1/admin/users/:userId/role` — change role (SUPER_ADMIN only).

Every mutation requires a `reason` string between 5 and 500 characters. ADMIN may manage only USER and SUPPORT accounts. SUPER_ADMIN may manage lower-privilege accounts. Neither role can modify its own account or a SUPER_ADMIN account. The API does not grant SUPER_ADMIN through user management.

Account status/role changes increment `tokenVersion`, revoke active device sessions and refresh tokens, and write an audit record in the same transaction. Closed accounts cannot be reactivated. The migration `20261226010000_admin_audit_append_only` adds a database trigger rejecting UPDATE and DELETE against `AdminAuditLog`.

These controls are a development implementation foundation. Privileged MFA, maker-checker approval, first-super-admin bootstrap/recovery, independent audit export, and PostgreSQL/browser integration tests remain production gates.


## Platform configuration

- `GET /api/v1/admin/config` — published snapshot and recent version history.
- `POST /api/v1/admin/config/drafts` — create a strictly validated draft with `config`, `baseVersion` and `reason`.
- `POST /api/v1/admin/config/:version/approve` — independent SUPER_ADMIN approval.
- `POST /api/v1/admin/config/:version/publish` — publish only by the recorded approver.
- `POST /api/v1/admin/config/:version/reject` — reject a draft with a reason.
- `GET /api/v1/config/public` — public-safe versioned snapshot; secret references are stripped.

ADMIN and SUPER_ADMIN may create drafts. Only SUPER_ADMIN can approve/reject/publish, and the creator cannot approve or reject their own draft. The same recorded approver must publish. The schema rejects raw secrets and production-gated flags. Country enablement requires compliance evidence. The current registry supports disabled/sandbox provider metadata only; it does not connect payment, ad or blockchain provider adapters.
