# ApkayA Rewards — QA, Security and Release Plan

## 1. Quality strategy

Test the platform as a set of end-to-end user journeys and failure modes, not only isolated screens.

### Test layers
- Unit: validation, reward eligibility, caps, pricing, recipes, permission policies and state transitions.
- Integration: API + PostgreSQL, migrations, queues, cache and provider adapters.
- Contract: OpenAPI compatibility and provider webhook fixtures.
- End-to-end: registration, recovery, mission completion, reward history, admin approval and wallet statement.
- Security: authentication, authorization, session fixation, CSRF, XSS, injection, SSRF, upload handling, rate limits, secrets exposure and abuse cases.
- Financial: double-entry invariants, atomicity, duplicate requests, concurrency, reversals, holds, rounding and reconciliation.
- Game: inventory ownership, reward issuance, replay/tamper resistance, progression boundaries and fairness.
- Performance: expected peak concurrency, API latency, queue backlog, database saturation and recovery.
- Accessibility: keyboard, screen reader, focus order, contrast, reduced motion and touch targets.

## 2. Mandatory abuse and failure cases

- User A requests User B's profile, wallet, transaction, reward history or inventory.
- Client changes reward amount, mission status, character stats, item quantity or price.
- Duplicate mission/ad/provider callback is replayed.
- Concurrent requests attempt to claim the same reward or consume the same item.
- Admin with insufficient role attempts a high-risk change.
- Admin attempts to approve their own restricted change.
- Provider webhook signature is invalid, stale, duplicated or out of order.
- Provider says paid but settlement/reconciliation differs.
- Database/queue is unavailable during a state transition.
- Session token is revoked while a request is in flight.
- Game client submits impossible stage time, battle result or inventory mutation.
- Reward campaign exceeds its budget or configured cap.

## 3. Security baseline

- Threat model and data-flow diagram maintained as code changes.
- MFA required for privileged staff; phishing-resistant method preferred.
- Argon2id or equivalent approved password hashing.
- Secure, HttpOnly, SameSite cookies for browser sessions where applicable; CSRF controls.
- Short-lived access and rotated refresh/session credentials.
- TLS, encryption at rest, KMS and secret rotation.
- Least privilege, object-level authorization and separation of duties.
- CSP, HSTS, strict CORS, output encoding and safe file handling.
- Dependency pinning, lockfile, SCA, SAST and secret scanning.
- WAF/rate limits/bot controls and anomaly alerts.
- Immutable audit records for privileged and financial events.
- Independent penetration test before production value-bearing capabilities.

## 4. Financial release gates

No real-value function is enabled until all relevant gates pass:
- Country-specific legal analysis and written provider approval for the exact merchant use case.
- Custody and safeguarding model approved.
- Ledger invariants and independent review complete.
- Provider sandbox and production certification complete.
- Webhook signature, replay, idempotency and reconciliation tested.
- Fees, limits, settlement timing, refunds and disputes disclosed.
- Fraud operations, manual review, support and incident response staffed.
- Emergency pause and rollback tested.

A successful provider API response is not evidence that the provider permits the business model or that funds have settled.

## 5. Mining and token gates

Real mining requires independently verifiable capacity, contracts, allocation methodology, cost model, downtime/maintenance terms, measurement source, payout calculations and legal clearance. Simulation must remain technically and visually separate.

APKYA issuance or transferability requires legal classification, tokenomics, utility, supply, vesting, governance, custody, smart-contract audit, multisig/timelock and monitoring. No return or appreciation promises.

## 6. CI/CD baseline

Extend existing GitHub Actions workflow to:
1. Install using the committed lockfile and frozen install.
2. Typecheck and build.
3. Run lint and formatting checks.
4. Run unit and integration tests.
5. Run dependency and secret scans.
6. Build deployment artifacts.
7. Deploy to staging on approved branch events.
8. Run smoke and end-to-end tests against staging.
9. Require manual approval for production.
10. Record release version and rollback target.

Do not expose production secrets to untrusted pull-request workflows.

## 7. Observability

Track:
- API availability, latency and error rates.
- Authentication failures, recovery anomalies and suspicious sessions.
- Reward claims, duplicate rejection, budget consumption and fraud review.
- Ledger imbalance alerts, webhook lag and reconciliation exceptions.
- Queue depth, database saturation and backup status.
- Game battle validation failures and abnormal progression.
- Admin changes, approvals and emergency feature-flag changes.

Use correlation IDs. Never log passwords, access tokens, seed phrases, private keys, full payment card data or unnecessary personal data.

## 8. Backup and recovery

- Encrypted automated database backups with defined retention.
- Point-in-time recovery where supported.
- Regular restore drills in an isolated environment.
- Object-storage versioning and lifecycle rules.
- Document RPO/RTO targets with the business owner.
- Keep infrastructure and deployment configuration reproducible.
- Verify ledger and reconciliation integrity after recovery.

## 9. Production go/no-go checklist

- [ ] Product scope and launch countries approved.
- [ ] Legal/provider approvals recorded for each enabled capability.
- [ ] Terms, privacy, disclosures and support channels published.
- [ ] Auth, access control and admin MFA verified.
- [ ] Critical and high security findings remediated or formally accepted.
- [ ] Automated tests and staging smoke tests pass.
- [ ] Ledger and reconciliation tests pass for any enabled financial feature.
- [ ] Monitoring, alerts and on-call ownership active.
- [ ] Backups and restore drill verified.
- [ ] Incident response and rollback rehearsed.
- [ ] Feature flags and emergency pause tested.
- [ ] Product, engineering, security, operations and compliance sign-off recorded.

## 10. Incident response

Maintain playbooks for account takeover, data exposure, provider compromise, ledger mismatch, reward exploit, game economy exploit, smart-contract incident and service outage. Each playbook identifies incident commander, containment actions, evidence preservation, communications, recovery and post-incident review.

## 11. Account verification and recovery test cases

Run these in an isolated test environment after SMTP and database configuration are available:

- [ ] Registration creates an unverified account and does not issue an access token.
- [ ] Registration sends a 24-hour verification link; only the token hash is stored.
- [ ] Login is denied before verification and succeeds after verification.
- [ ] Verification links are single-use; expired, malformed and replayed tokens fail safely.
- [ ] Resending verification invalidates earlier unused links and returns a generic response for unknown/verified accounts.
- [ ] Forgot-password returns the same public response for existing and unknown email addresses.
- [ ] Password reset links expire after 60 minutes, are single-use and cannot be replayed.
- [ ] Password reset increments the account token version, revokes every active session and refresh token, and previously issued access tokens are rejected.
- [ ] Concurrent verification/reset submissions cannot consume the same token twice.
- [ ] Production startup fails when SMTP host, credentials or sender are missing.
- [ ] SMTP failures do not disclose whether an account exists; delivery failures are logged without logging raw tokens in production.
- [ ] Development-only email links appear in API logs and are never returned in API JSON responses.

## 12. Automated API security unit tests

The API workspace includes Node's built-in test runner coverage for session creation, refresh-token rotation, refresh-token replay detection and password-reset session revocation. CI runs these tests after the monorepo build with `npm test --workspace apps/api`. These unit tests complement, but do not replace, PostgreSQL-backed integration tests and browser-level CSRF/cookie tests.

## 13. Secure session and refresh-token test cases

- [ ] Login sets an HttpOnly refresh cookie and never includes a refresh token in the JSON response.
- [ ] Production refresh cookies are Secure, HttpOnly, SameSite=None and scoped to the auth route; development cookies remain usable on localhost.
- [ ] Refresh rejects missing cookies, unknown tokens, expired tokens, revoked tokens and untrusted/missing browser Origins.
- [ ] A successful refresh consumes the old token and issues a new token; only the hash is persisted.
- [ ] Replaying a consumed refresh token revokes the entire session family and all its refresh tokens.
- [ ] Two simultaneous refreshes using the same token cannot both succeed; the losing request revokes the session.
- [ ] Every protected API request rejects an access JWT if its server-side session has been revoked or expired.
- [ ] Logout revokes the current session and clears the cookie with matching path/security attributes.
- [ ] Logout-all revokes every active session for the user, including the current one.
- [ ] A user can list only their own active sessions and revoke only sessions belonging to their own account.
- [ ] Revoking the current session invalidates the current access JWT and clears its refresh cookie.
- [ ] Browser startup restores an existing session without storing refresh tokens in JavaScript-accessible storage.
- [ ] Browser API requests retry once after access-token expiry and refresh requests are serialized across tabs where Web Locks is supported.
- [ ] Refresh/session responses never reveal raw token hashes, refresh token values or another user's device metadata.
- [ ] User-Agent metadata is length-limited; no IP address is stored by this feature.


## 14. Admin user-management verification cases

- [ ] Non-admin users cannot call any `/admin/users` route.
- [ ] ADMIN cannot change roles, close accounts, modify ADMIN accounts or modify SUPER_ADMIN accounts.
- [ ] SUPER_ADMIN cannot modify their own account or another SUPER_ADMIN account.
- [ ] No API request can grant SUPER_ADMIN.
- [ ] Every state-changing request rejects a missing, short or oversized reason.
- [ ] Suspension blocks protected requests and revokes all active refresh tokens and sessions.
- [ ] Reactivation does not revive old sessions; the user must sign in again.
- [ ] Closed accounts cannot be reactivated or modified through user management.
- [ ] Role changes invalidate existing access tokens and refresh sessions.
- [ ] Concurrent status/role changes cannot overwrite a newer account state or produce an unaudited mutation.
- [ ] Audit before/after snapshots, actor, target and reason commit atomically with the account mutation.
- [ ] Database UPDATE/DELETE against AdminAuditLog is rejected by the append-only trigger.
- [ ] Search/filter results are scoped, stable, bounded to 100 records and cursor pagination cannot skip/duplicate records.
- [ ] Admin detail responses never include password hashes, verification/reset tokens, refresh tokens or access tokens.
- [ ] Browser UI hides privileged controls from unauthorized roles, while API tests prove server-side enforcement independently.
- [ ] Privileged MFA, maker-checker and external audit export are verified before production use.


## 15. Platform configuration and Astryx UI verification

- [ ] Prisma migration applies cleanly to a fresh PostgreSQL database and to an existing development database.
- [ ] Configuration schema rejects unknown keys, raw credential values, duplicate codes and invalid country/currency/network references.
- [ ] An enabled country requires compliance approval and a non-empty evidence reference.
- [ ] Payment/ad provider records accept sandbox mode only; raw secret values are never persisted or returned.
- [ ] Public configuration omits secret-manager references, disabled countries, disabled networks and disabled providers.
- [ ] ADMIN can create drafts but cannot approve, reject or publish.
- [ ] A draft creator cannot approve or reject their own draft.
- [ ] Only the recorded independent SUPER_ADMIN approver can publish.
- [ ] Publication rejects stale base versions and atomically supersedes the previous published version.
- [ ] Concurrent draft/publication attempts return a conflict and do not create multiple published versions.
- [ ] Every draft, approval, rejection and publication has an immutable audit record with actor and reason.
- [ ] Production-gated flags remain rejected by schema validation in this release.
- [ ] Public configuration cache headers are bounded and do not cache administrative endpoints.
- [ ] Astryx package versions remain aligned; Vite build, TypeScript build and production bundle size are checked.
- [ ] Keyboard navigation, visible focus, reduced motion, screen-reader labels and mobile viewport behavior are verified for the new configuration panel.
- [ ] Existing dashboard, auth, Rewards, Settings and Paper Trading screens are visually regression-tested after Astryx CSS imports.
