# Deployment, Operations and Disaster Recovery

**Status:** Operational blueprint. Hosting provider and production topology are not selected.

## 1. Environment separation

Maintain separate local, CI, staging and production environments:
- Separate databases, buckets, provider accounts, credentials, webhook URLs and signing resources.
- Staging must never use production payment keys or mainnet signer access.
- Production secrets are injected at runtime from a managed secret store.
- Access to production is role-restricted, MFA-protected and audited.
- Production data must not be copied to local machines for debugging.

## 2. Proposed topology

- Web frontend behind CDN/WAF.
- API service and background workers in a managed runtime.
- Managed PostgreSQL with private networking and automated backups.
- Optional Redis/queue after workload need is proven.
- Private object storage for uploads and exports.
- Centralized logs, metrics, traces and alerting.
- Secrets manager/KMS for credentials and encryption.
- GitHub Actions for CI and controlled deployments.

Choose cloud/region only after reviewing data residency, latency, service availability, cost, recovery options and legal requirements.

## 3. CI/CD requirements

Pull request:
1. Install from committed lockfile using frozen/clean install.
2. Typecheck, lint, format check and build.
3. Run unit/integration/contract tests.
4. Scan dependencies and secrets.
5. Build immutable artifact.
6. Review migration changes and permissions.

Staging:
1. Deploy reviewed commit.
2. Apply backward-compatible migrations.
3. Run smoke and end-to-end tests.
4. Verify logs, metrics, webhooks and background jobs.
5. Obtain product acceptance.

Production:
1. Require protected branch and authorized approval.
2. Verify release notes, migrations, backups and rollback plan.
3. Deploy gradually where supported.
4. Run health and synthetic checks.
5. Monitor error budget and business metrics.
6. Stop/rollback if critical thresholds breach.

Never expose production secrets to untrusted fork pull requests.

## 4. Database change and rollback policy

- Every schema change uses versioned migrations.
- Prefer expand/contract changes compatible with previous application version.
- Back up before high-risk migrations.
- Test migrations from an empty database and from the previous release.
- Do not assume application rollback reverses a data migration.
- Financial journal history is never deleted or rewritten to "roll back" a transaction.

## 5. Monitoring and alerting

Alert on:
- API availability, latency and elevated 4xx/5xx.
- Authentication abuse and privileged access anomalies.
- Reward claim spikes, duplicate events and budget exhaustion.
- Ledger imbalance, reconciliation exceptions and payout failures.
- Webhook signature failures, queue backlog and provider downtime.
- Database saturation, storage growth and failed backups.
- Elevated game progression anomalies and inventory conflicts.
- Unexpected configuration changes and kill-switch activation.

Each alert needs an owner, severity, response target and runbook.

## 6. Backup and recovery

- Encrypt database backups and object storage.
- Define RPO/RTO with business owners before production.
- Enable point-in-time recovery where supported.
- Keep backups isolated from production credentials.
- Perform scheduled restore drills in a separate environment.
- Verify database constraints, ledger invariants, object references and application health after restore.
- Document recovery of secrets, certificates, DNS, deployment configuration and provider webhook endpoints.
- Record restore evidence and remediation.

## 7. Incident response

Common playbooks:
- Account takeover / credential stuffing.
- Provider API key exposure.
- Payment or ledger mismatch.
- Fraud/reward exploit.
- Data exposure/privacy incident.
- Blockchain signer or smart contract compromise.
- Mining operator outage or disputed measurement.
- Application outage or failed deployment.

For every incident: declare severity, assign incident commander, contain impact, preserve evidence, notify required parties, recover safely, communicate with affected users where required, and complete a post-incident review.

## 8. Emergency controls

- Global maintenance mode.
- Per-provider disable switch.
- Per-country and per-feature flags.
- Stop reward claims without deleting claim history.
- Stop withdrawals/transfers where legally and operationally permitted.
- Disable blockchain signing and rotate/revoke credentials.
- Pause token contract only if the audited contract has a safe pause mechanism.
- Ensure support and compliance know the activation procedure.

## 9. Operational ownership

Assign named owners for engineering on-call, database, security, finance/reconciliation, provider relationships, customer support and legal/compliance escalation. A small team may combine roles, but sensitive approvals and financial release controls must retain separation of duties.

## 10. Go-live checklist

- Production architecture and data region approved.
- Secrets and key rotation verified.
- CI/CD protected and rollback tested.
- Monitoring and on-call enabled.
- Backup restore drill completed.
- Security review and critical findings closed.
- Terms, privacy, support and incident communications published.
- Provider/legal approval documented for every enabled capability.
- Financial reconciliation tested for any enabled financial flow.
- Product, engineering, security, operations and compliance sign-off recorded.
