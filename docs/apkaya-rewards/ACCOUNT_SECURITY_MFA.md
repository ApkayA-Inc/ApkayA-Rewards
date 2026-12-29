# Account Security and MFA

## Scope

This milestone adds authenticator-based multi-factor authentication to the web/API account flow. It is separate from the deferred CI and final verification milestone.

## Implemented in this branch

- Adds per-user MFA state and encrypted secret columns.
- Encrypts TOTP secrets using AES-256-GCM with a dedicated 32-byte key supplied through `MFA_ENCRYPTION_KEY`.
- Adds TOTP generation/verification using the RFC 6238 time-based one-time password format (SHA-1, six digits, 30-second period, one adjacent time-step tolerance).
- Requires a second factor after password verification and before creating a normal authenticated session.
- Stores only SHA-256 hashes of opaque, five-minute login challenge tokens.
- Limits MFA login attempts to five per challenge and rate-limits login challenge verification and enrollment endpoints.
- Generates ten one-time recovery codes and stores only their SHA-256 hashes.
- Consumes recovery codes atomically and prevents reuse of the same TOTP counter during MFA login.
- Adds authenticated enrollment, confirmation and disable endpoints. Disabling MFA requires the account password and current authenticator code and revokes active sessions.

## API

- `POST /api/v1/auth/mfa/verify-login` — completes a pending login challenge using an authenticator or recovery code.
- `POST /api/v1/auth/mfa/setup` — creates a pending authenticator secret and returns its setup key and `otpauth://` URI.
- `POST /api/v1/auth/mfa/confirm` — confirms enrollment and returns the recovery codes once.
- `POST /api/v1/auth/mfa/disable` — requires password and authenticator code; revokes sessions.

A password login for an MFA-enabled account returns `mfaRequired`, a short-lived challenge and no access or refresh token. The normal HttpOnly refresh cookie is only issued after successful second-factor verification.

## Required deployment secret

Generate a dedicated 32-byte key and store it in the deployment secret manager:

```bash
openssl rand -base64 32
```

Set the resulting value as `MFA_ENCRYPTION_KEY`. Do not commit the actual key, reuse the JWT signing key, or change this key without a planned secret-rotation procedure. Loss of the key makes enrolled TOTP secrets undecryptable.

## Remaining work and limitations

- Recovery-code rotation and an account recovery/support procedure are not implemented.
- Step-up MFA for privileged actions (role changes, configuration publication, reward reversals and other sensitive operations) is not yet wired into those domains.
- MFA enrollment currently requires an authenticated session but does not yet require password re-entry before starting setup.
- Suspicious-login notifications, trusted-device policy, cross-tab/session concurrency testing and audit-event coverage remain outstanding.
- The web UI presents the setup key and recovery codes, but no QR-code rendering or dedicated recovery-code rotation interface exists.
- MFA encryption-key format is checked when MFA cryptographic operations run; production startup validation and key-rotation tooling remain outstanding.
- No local build, Prisma generation/validation, migration application, unit tests, browser tests or CI runs have been performed. This branch is not build-verified or production-ready.

## Release gate

Before production use, complete the remaining recovery and step-up flows, validate migration and schema compatibility against PostgreSQL, test concurrent challenge/recovery-code consumption, review TOTP replay behavior, test the browser login/enrollment/disable journeys, and complete a security review. Keep MFA opt-in until those gates are approved.
