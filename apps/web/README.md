# ApkayA Rewards Web

React + TypeScript + Vite web application for the ApkayA Rewards MVP.

## Local development

1. From the repository root, run `npm install`.
2. Copy `apps/web/.env.example` to `apps/web/.env.local`.
3. Set `VITE_API_BASE_URL` to the API base URL (default: `http://localhost:4000/api/v1`).
4. Start the API by following [the API setup guide](../api/README.md).
5. In another terminal, run `npm run dev --workspace apps/web`.

## Authentication integration

- The sign-in and registration screens call `POST /auth/login` and `POST /auth/register`.
- Successful authentication opens the existing dashboard and displays the API-returned account name and email.
- Sign out clears the in-memory access token and returns to the sign-in screen.
- The access token is deliberately held only in React memory in this development milestone. A page reload requires signing in again; it is not written to localStorage or sessionStorage.
- This is not a production session design. Before production, implement a reviewed secure session strategy (preferably HttpOnly, Secure, SameSite cookies with CSRF protection where appropriate), refresh/revocation, email verification, recovery, MFA and session controls.

The dashboard's balances, rewards, mining, token and game content remain illustrative UI data. Authentication does not enable deposits, withdrawals, redeemable rewards, live mining, token issuance or trading.
