# Security, Risk and Compliance Baseline

## Security posture
Security is a continuous engineering and operational program, not a claim that a system is exploit-proof. Apply defense in depth and independent verification before any real-money or token functionality.

## Application controls
- MFA/passkeys for users and mandatory phishing-resistant MFA for privileged staff.
- RBAC/ABAC with least privilege, scoped admin roles, separation of duties and time-limited privileged access.
- Password hashing with the current bcrypt implementation (12 rounds; migration to Argon2id remains a production security review item), secure refresh-token rotation and device/session revocation.
- TLS in transit, envelope encryption at rest, KMS-managed keys and documented rotation.
- Secrets manager for API keys; never send secrets to browsers, mobile bundles, logs, analytics or public config.
- CSRF protection where cookie sessions are used; strict CORS, CSP, HSTS, secure cookies and output encoding.
- Server-side validation, parameterized queries, SSRF protections, upload scanning, dependency pinning and software composition analysis.
- Rate limits, bot detection, anomaly monitoring, account recovery protections and anti-enumeration responses.

## Financial and provider controls
- Double-entry immutable ledger with atomic-unit amounts, per-asset balancing and unique idempotency keys.
- Separate pending, available, held, settled and reversed states; no balance mutation from client-side events.
- Verify webhook signatures, timestamps and replay windows; persist and deduplicate event IDs.
- Dual control for fee changes, payout approvals, provider credential changes, treasury movements and token operations.
- Daily provider/chain reconciliation; alert and pause affected rails on unexplained discrepancies.
- Withdrawal allowlists, velocity limits, cooling-off rules, risk scoring and manual review thresholds.
- Never collect or store card PAN/CVV; use provider-hosted/tokenized payment flows.

## Game and reward integrity
- Server-authoritative inventory, summon odds, pity counters, battle results, rank upgrades and reward grants.
- Validate every client action against current ownership, version, cooldown, energy, material and campaign rules.
- Detect ad callback replay, emulator farms, click injection, device farms, referral rings and multi-account abuse.
- Keep virtual-only game currency distinct from cash-equivalent balances and token balances.
- Publish summon odds and enhancement rules; record versioned rules with each transaction.

## Blockchain and mining gates
- No private keys or seed phrases in source control, app storage or database. Use audited custody/signing infrastructure or a clearly non-custodial model.
- Chain allowlists, address validation, confirmation thresholds, withdrawal simulation, transaction screening and emergency pause.
- Independent smart-contract audit, fuzzing, invariant testing, multisig governance and timelocked upgrades before mainnet.
- Real mining requires evidence of equipment/control, pool statements, energy/hosting costs, maintenance, downtime, contract rights, fees and payout calculation. Do not market simulated output as mining.

## Compliance workstreams
Obtain qualified counsel and relevant regulator/provider guidance for each country before launch. Assess AML/CFT, KYC, sanctions screening, money transmission/payment services, virtual-asset service rules, consumer protection, tax, data privacy, cybersecurity, advertising disclosures, gambling/loot-box rules, minors/age gating, app-store policies and NFT/marketplace obligations.

For a Philippines launch, obtain specific advice on applicable BSP, AMLC, SEC, NPC, DTI/consumer and tax obligations as relevant to the actual product activities. A payment-provider account or submitted verification is not itself approval for every payment, e-wallet, crypto, custody, exchange or mining activity.

## Operational readiness
Maintain threat models, secure SDLC, code review, SAST/DAST, dependency and container scans, penetration tests, bug bounty/VDP, backups and restore drills, incident response, breach notification playbooks, key compromise procedures, vendor due diligence and disaster recovery exercises.

## Release gates
Do not enable any real-value capability until legal approval, provider written approval, production reconciliation, operational monitoring, external security assessment, user disclosures, customer support and rollback/kill-switch procedures are signed off.
## Account identity hardening implemented in the API foundation

- Registration creates an unverified account; login is blocked until email verification succeeds.
- Verification tokens and password-reset tokens are cryptographically random, single-use, expire, and are stored only as SHA-256 hashes.
- Resending a verification or reset link invalidates previous unused tokens for that user.
- Password reset increments a per-user token version; JWT authentication checks this version so previously issued access tokens are rejected after the password changes.
- Forgot-password responses are generic and do not disclose whether an email is registered.
- Registration, login, verification, resend and reset endpoints have explicit rate limits in addition to the global API throttle.
- Production API startup requires SMTP host, credentials and sender configuration. Development can log one-time links to the API process output only.

Remaining identity/security work includes MFA, email-change verification, suspicious-login notifications, abuse monitoring, CAPTCHA/risk controls, and scheduled deletion of expired session and token records. Email verification does not replace KYC/AML or payment-provider onboarding where those are legally required.

## Server-managed account sessions

The current API foundation uses opaque refresh tokens stored as SHA-256 hashes and short-lived access JWTs bound to server-side session records. Browser refresh tokens are held in HttpOnly cookies and never exposed to JavaScript. Production cookies are Secure and SameSite=None; cookie-based refresh and logout requests validate the exact configured browser Origin. Protected API requests verify both the JWT and the active server-side session, allowing logout, logout-all and per-device revocation to invalidate access tokens immediately.

Each browser session has a proposed fixed 30-day absolute lifetime. The implementation records a truncated User-Agent string for device visibility and does not store IP addresses. Expired session/token cleanup and a formal metadata retention period are not yet implemented; this is tracked as an open privacy/security decision. Native mobile clients must use platform secure storage and a separately designed token transport, not the browser cookie flow.


## Administrator account controls

The current admin user-management implementation applies server-side role checks, reason-required mutations, self-modification protection, no API path for granting SUPER_ADMIN, session invalidation on role/status changes, and transactionally recorded before/after audit snapshots. A PostgreSQL trigger rejects UPDATE and DELETE against the audit table. This does not protect against a database owner or infrastructure administrator disabling the trigger or rewriting storage; production must export audit events to independently controlled immutable storage. Privileged MFA/passkeys, maker-checker approvals, break-glass access, admin anomaly monitoring and a documented first-super-admin bootstrap process remain mandatory release gates.


## Versioned platform configuration controls

The Admin Configuration Center validates configuration against a strict schema, rejects unknown keys and raw provider credential values, and stores only secret-manager references. The public snapshot removes those references. Country enablement requires an explicit compliance approval marker and evidence reference. Payment/ad provider registry entries are limited to disabled or sandbox modes in this release.

Configuration drafts require independent SUPER_ADMIN approval. The draft creator cannot approve or reject the draft, and only the recorded approver can publish. Publishing checks the base version, supersedes the old version atomically and records each transition in the append-only audit log. A partial unique index enforces one published version. This is an application/database workflow, not a substitute for independent audit export or privileged MFA.

The current schema blocks production payment, deposit, withdrawal, real-mining, token-transfer, live-trading and rewarded-ad feature flags. Provider secret-manager connectivity, signed public snapshots, automated credential validation, staged rollout and independent audit export remain production gates.
