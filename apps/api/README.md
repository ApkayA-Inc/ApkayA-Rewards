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

## Authentication endpoints
- `POST /api/v1/auth/register` — create a development account.
- `POST /api/v1/auth/login` — issue a short-lived access token.
- `GET /api/v1/auth/me` — authenticated profile; requires `Authorization: Bearer <token>`.

Example registration body:
```json
{"email":"demo@example.com","password":"ChangeThisPassword123!","displayName":"Demo Explorer"}
```

## Security boundary
This is a development foundation, not production-ready identity. Email verification, password recovery, refresh-token rotation/revocation, MFA, session/device management, admin bootstrap, durable audit events, production CORS/rate limits and automated security tests remain required. Never use real customer data or production secrets in local development.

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

The endpoint derives the user ID from the verified access token. Users cannot change their email, role, account status or verification state through this API. Email changes, password recovery, email verification and MFA remain separate identity workflows and are not enabled yet.

## User profile endpoints

- `GET /api/v1/users/me` — returns the authenticated user's profile.
- `PATCH /api/v1/users/me` — updates the authenticated user's display name only.

The endpoint derives the user ID from the verified access token. Users cannot change their email, role, account status or verification state through this API. Email changes, password recovery, email verification and MFA remain separate identity workflows and are not enabled yet.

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

Verification tokens expire after 24 hours; password-reset tokens expire after 60 minutes. Only SHA-256 token hashes are stored in PostgreSQL. Tokens are single-use and previous unused tokens are invalidated when a new link is requested. Password reset increments the user's token version, immediately invalidating previously issued access tokens on their next request.

### Outbound email configuration

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` and `EMAIL_FROM`. Production startup refuses to proceed without SMTP host, username, password and sender address. In development only, when SMTP is not configured, the API writes verification/reset links to its server log; it never returns raw tokens in API responses. Do not use development email logging in production.
