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
