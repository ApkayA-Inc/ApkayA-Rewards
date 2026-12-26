# Local Development Setup

**Current repository reality:** The inspected application is a React + TypeScript + Vite web prototype in `apps/web`. There is no implemented API, database, authentication, or mobile app yet. The backend steps below describe the planned future development environment and must be updated when implementation lands.

## 1. Prerequisites

- Git and access to `ApkayA-Inc/ApkayA-Rewards`.
- Node.js LTS version selected by the repository's `.nvmrc` / `engines` field once standardized.
- npm version compatible with the committed lockfile.
- Code editor and terminal.
- Docker Desktop or local PostgreSQL when the API/database phase is implemented.
- Optional: API client (curl, Bruno, Insomnia or Postman), database GUI and GitHub CLI.

Do not install global CLI tools unless the project explicitly requires them.

## 2. Clone and install the current web prototype

```bash
git clone https://github.com/ApkayA-Inc/ApkayA-Rewards.git
cd ApkayA-Rewards
npm install
npm run dev
```

Use the terminal's printed local URL. To run the current build:

```bash
npm run build
```

Check root and `apps/web/package.json` before relying on script names; this guide must be kept synchronized with the actual package scripts and lockfile.

## 3. Branch workflow

- Start from an up-to-date `main`.
- Create a task branch, for example `feat/auth-registration` or `docs/provider-setup`.
- Keep commits focused and reviewable.
- Do not push secrets, local database dumps, customer data, or populated environment files.
- Open a pull request and include tests, screenshots where relevant, migration notes, and documentation updates.
- Do not force-push shared branches without explicit coordination.

## 4. Environment setup

1. Copy `.env.example` to a local ignored env file only after the API introduces the environment loader.
2. Fill local-only values using dummy credentials or provider sandbox keys.
3. Confirm no secret appears in `git status`, frontend bundles, logs or screenshots.
4. Run startup validation and confirm the application identifies the environment as local.
5. Never use live payment, production wallet or mainnet signing credentials for routine development.

See [Environment Variable Registry](ENVIRONMENT_VARIABLES.md) and [API Keys and Provider Credential Setup](API_KEYS_AND_CREDENTIAL_SETUP.md).

## 5. Planned API/database workflow

These steps become executable after the backend is added:
- Start PostgreSQL using the committed Compose/devcontainer configuration.
- Create a local database and restricted application user.
- Run schema migrations from a clean database.
- Seed synthetic users, campaigns, assets and game fixtures.
- Start API and worker processes.
- Verify health/readiness endpoints and OpenAPI output.
- Run unit, integration, contract and end-to-end tests.
- Reset only disposable local databases; never run destructive reset commands against staging or production.

The backend must document the exact ORM, migration commands, seed commands, test commands and supported Node/PostgreSQL versions when chosen.

## 6. Sandbox integration testing

- Create separate sandbox projects and credentials for each provider.
- Use synthetic identities and provider test fixtures.
- Test signature verification, invalid signatures, retries, duplicate events, out-of-order events, timeouts and reconciliation mismatches.
- Keep outbound email/SMS restricted to approved test recipients until production approval.
- Use blockchain testnets only if a chain integration is approved; do not use mainnet funds during local development.

## 7. Troubleshooting checklist

| Symptom | First checks |
|---|---|
| Install fails | Node/npm versions, lockfile consistency, network/proxy, package scripts |
| Vite cannot start | Port conflict, missing package, config syntax |
| API cannot connect to DB | Host/port, database exists, credentials, TLS, migration state |
| Auth cookie not stored | Local origin, Secure/SameSite settings, CORS credentials, browser policy |
| Webhook test fails | Public tunnel URL, signature source, raw body handling, timestamp and replay rules |
| Provider request unauthorized | Correct environment, key scope, account activation, key rotation |
| Build passes but app is blank | Browser console, route errors, API base URL, runtime config |

## 8. Onboarding completion

A new developer is onboarded when they can:
- Clone and build the current app.
- Explain which features are prototype versus implemented.
- Run the tests and understand failures.
- Identify where secrets belong without receiving production secrets.
- Create a branch and submit a reviewable PR.
- Locate product decisions, architecture, API, security and release documentation.

## 9. Required updates as code evolves

When backend, database, Docker, mobile or provider integration is implemented, replace planned instructions with exact verified commands and tested versions. Never leave example commands that have not been executed against the repository.

## Development email verification

The API supports local account verification without a paid email service:

1. Leave `SMTP_HOST` empty in `apps/api/.env`.
2. Start the API as described above.
3. Register through the web app.
4. Check the API terminal output for the development verification link.
5. Open the link in the same web app origin; the frontend submits the one-time token to the API.
6. Use **Forgot password** to test password recovery; the development reset link is also written to the API terminal.

This development-only logging is disabled in production. Production requires SMTP host, credentials and a verified sender address. Never commit real SMTP credentials.

## Browser session behavior

After signing in, the API sets an HttpOnly refresh cookie. The web app keeps the short-lived access token in memory and restores a session on page reload by calling `POST /api/v1/auth/refresh` with browser credentials. Protected API calls retry once after a 401 if refresh succeeds. Use the same browser origin configured in `WEB_ORIGIN`; the refresh/logout endpoints reject missing or untrusted Origin headers. In development the default web origin is `http://localhost:5173`.
