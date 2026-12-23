# ApkayA Rewards API

NestJS API foundation for the ApkayA Rewards monorepo.

## Requirements
- Node.js 22+
- npm 10+
- Docker Desktop or PostgreSQL 16+

## Local setup
1. From repository root run `npm install`.
2. Copy `apps/api/.env.example` to `apps/api/.env`.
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
