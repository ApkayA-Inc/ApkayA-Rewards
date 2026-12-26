# Admin User Management

**Implementation status:** API and React dashboard controls are implemented on `feat/admin-user-management`. Automated tests are authored; build, migration and runtime verification remain pending.

## Purpose

Give authorized operations staff a controlled way to locate accounts, inspect account/session metadata, respond to abuse and manage support access. This is an administrative control plane, not a substitute for a formal case-management, KYC, AML or sanctions system.

## API

All routes require a valid bearer access token and the server-side role check.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/v1/admin/users` | Search and filter accounts; cursor pagination |
| GET | `/api/v1/admin/users/:userId` | Account profile and recent device-session metadata |
| POST | `/api/v1/admin/users/:userId/suspend` | Suspend an active account |
| POST | `/api/v1/admin/users/:userId/reactivate` | Reactivate a suspended account |
| POST | `/api/v1/admin/users/:userId/close` | Permanently close an account |
| PATCH | `/api/v1/admin/users/:userId/role` | Change an account role |

List query parameters: `search` (email, display name or user ID), `status`, `role`, `limit` (1–100) and `cursor`. Results use stable newest-first ordering and return `items` plus `nextCursor`.

Every state-changing request requires a reason between 5 and 500 characters. Reasons are persisted with the before/after account snapshot in the administrator audit log.

## Permission model

| Action | ADMIN | SUPER_ADMIN |
|---|---|---|
| List and inspect users | Yes | Yes |
| Suspend/reactivate USER or SUPPORT | Yes | Yes |
| Suspend/reactivate ADMIN | No | Yes |
| Close an account | No | Yes |
| Change USER/SUPPORT/ADMIN roles | No | Yes |
| Grant SUPER_ADMIN | Never through this API | Never through this API |
| Modify own account | Never | Never |
| Modify a SUPER_ADMIN account | Never | Never |

The API re-checks the authenticated user's role from the database through the JWT strategy on each protected request. Frontend visibility is only a usability measure; it is not an authorization boundary.

## Session invalidation

Suspension, reactivation, closure and role changes increment the user's `tokenVersion`, revoke active server-side sessions and revoke their refresh tokens. The user must authenticate again after reactivation or a role change. Closed accounts cannot be reactivated through this interface. Account records are retained; this feature does not hard-delete user data or ledger history.

## Audit integrity

Each operation writes an audit row in the same database transaction as the account change. The row records actor, action, target user, reason, before/after snapshots and timestamp. A database trigger rejects UPDATE and DELETE operations on `AdminAuditLog`. This is append-only application/database protection, not tamper-proof storage against a database owner or privileged infrastructure operator; production audit export to independently controlled immutable storage remains a release requirement.

## Frontend

The Admin dashboard includes user search, role/status filters, account verification status, recorded-session count, recent device-session details, reason-required account actions and super-admin-only role editing. The dashboard refreshes user and audit data after a successful mutation.

## Production gates and remaining work

- Require MFA/passkeys for privileged accounts before production administration.
- Decide the bootstrap and recovery process for the first super administrator; public registration must never assign privileged roles.
- Define maker-checker approval for high-impact actions, including staff role changes and account closure.
- Define account closure, data-retention, appeals and reinstatement policy with legal/privacy review.
- Add PostgreSQL-backed concurrency tests, controller authorization tests and browser end-to-end tests.
- Export audit events to separately controlled immutable storage and monitor privileged actions.
- Add admin-specific rate-limit and anomaly alerts, plus a break-glass access procedure.

No payment, wallet custody, payout, token issuance or live-trading permission is granted by this module.
