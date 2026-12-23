# Implementation Status

**Milestone:** Backend and authentication foundation  
**Branch:** `feat/backend-auth-foundation`  
**Status:** scaffold committed; local execution and CI verification remain required.

## Delivered
- NestJS API workspace in npm monorepo.
- PostgreSQL 16 local Docker Compose service.
- Prisma user schema and initial SQL migration.
- Zod environment validation.
- Global request validation and configurable CORS.
- Health endpoint.
- Registration, login and authenticated profile endpoints.
- bcrypt password hashing, short-lived JWT access tokens and active-account checks.
- Basic API throttling and setup guide.

## Endpoints
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Liveness check |
| POST | `/api/v1/auth/register` | Create development account |
| POST | `/api/v1/auth/login` | Authenticate and issue access token |
| GET | `/api/v1/auth/me` | Read authenticated profile |

## Not production-ready
Email verification, password reset, refresh-token rotation/revocation, MFA, session/device management, admin bootstrap, durable audit trail, stricter CORS, production rate limiting, comprehensive automated tests, lockfile generation and CI execution remain outstanding.

No payment, cash-out, custody, trading execution, real mining or token issuance is implemented in this milestone.


## Web authentication integration

- Added sign-in and account-registration screens to the existing React dashboard.
- Connected the forms to the NestJS `/auth/login` and `/auth/register` endpoints.
- Displays the authenticated account name and email in the existing dashboard shell.
- Added sign-out and configurable `VITE_API_BASE_URL` via `apps/web/.env.example`.
- The access token is held in React memory only; a page reload requires sign-in again. It is not persisted to browser storage.
- This is a development integration, not a production session implementation. A reviewed HttpOnly cookie/session design, CSRF protections where applicable, refresh/revocation, email verification, recovery, MFA and security testing remain required.
- Dashboard financial/reward/mining/game data remains illustrative and is not populated from a real ledger or external provider.

## Verification update

The web integration files have been written to the feature branch and fetched back for inspection. GitHub Actions has not yet reported a run for the latest feature-branch commit. No local dependency installation, TypeScript build, API integration test or browser smoke test has been completed in this environment. Do not mark the milestone build-verified until those checks pass.
