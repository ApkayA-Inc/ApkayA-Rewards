# Data Privacy, Security Classification and Retention

**Status:** Policy blueprint requiring review by qualified privacy/legal counsel for each launch country. This is not legal advice or a substitute for a formal privacy impact assessment.

## 1. Privacy principles

- Collect only data necessary for a defined product purpose.
- Document lawful basis/consent purpose before collection.
- Separate required service data from optional marketing and analytics consent.
- Provide clear notices at the point of collection.
- Restrict access by role and business need.
- Encrypt sensitive data in transit and at rest.
- Define retention and deletion before launch.
- Provide processes for access, correction, export, deletion and consent withdrawal where applicable.
- Assess vendors, subprocessors, cross-border transfers and data residency.

## 2. Data classification

| Class | Examples | Handling |
|---|---|---|
| Public | Published product copy, public asset catalogue | May be exposed publicly after review |
| Internal | Feature flags, non-sensitive operational metadata | Staff-only; role-scoped |
| Confidential | Email, phone, profile, support case, transaction metadata | Encrypted, least privilege, audited |
| Restricted | Password hashes, session secrets, KYC references, payment identifiers, identity evidence, private keys | Strong access control, encryption, minimized retention; never logged |
| Financial records | Ledger journals, settlement and reconciliation evidence | Immutable/auditable; retention set by legal and accounting requirements |

Never store raw card data unless a separately approved compliant architecture requires it; prefer provider-hosted/tokenized payment methods.

## 3. Data inventory required before launch

For each field or event record:
- Data element and source.
- Purpose and lawful basis.
- Data subject category.
- Classification and access roles.
- Storage location and region.
- Vendors/subprocessors receiving it.
- Retention period and deletion/anonymization method.
- Cross-border transfer basis.
- Security controls and incident contact.

## 4. Retention schedule

Do not invent fixed retention periods before legal and business review. Create a schedule for:
- Account/profile data.
- Authentication/session/security logs.
- Consent and policy-version evidence.
- Identity/KYC references and verification outcomes.
- Payment, ledger, tax and reconciliation records.
- Reward and advertising attribution records.
- Support tickets and dispute evidence.
- Analytics events and crash reports.
- Game telemetry and moderation records.
- Backups and archived exports.

Retention must be purpose-based, documented and reviewed. Financial records may have mandatory retention that differs from account profile deletion. Deletion requests must not corrupt immutable financial audit history; where required, remove or anonymize personal identifiers while preserving legally required records.

## 5. User rights and workflows

Implement authenticated workflows for:
- View/download profile and supported personal data.
- Correct profile information.
- Change consent preferences.
- Request account closure.
- Request deletion where applicable.
- Export user-generated content where applicable.
- Appeal a verification or fraud decision through support.

Verify identity proportionately. Do not reveal sensitive account existence or verification details to an unauthenticated requester.

## 6. Analytics and telemetry

- Define an event allowlist and prohibit secrets, message content and unnecessary PII.
- Use pseudonymous identifiers where possible.
- Honor required consent and opt-out settings.
- Mask IP or shorten retention where appropriate.
- Scrub crash reports and request traces.
- Restrict access and exports.
- Document vendor region and retention settings.

## 7. Privacy incident response

Maintain a workflow for suspected loss, unauthorized access, accidental disclosure, vendor incident and credential exposure. Preserve evidence, contain access, assess affected data/people/jurisdictions, notify authorities and individuals when legally required, document decisions and complete remediation.

## 8. Philippines launch consideration

If the Philippines is selected, obtain advice on the Data Privacy Act of 2012 and applicable National Privacy Commission requirements, including registration/notification, data sharing, breach notification, data subject rights, DPO and cross-border transfer obligations as they apply to the actual processing. Do not treat this section as a determination that every requirement applies.

## 9. Required artifacts

Before production: data-flow diagram, data inventory, privacy notice, consent matrix, retention schedule, vendor/subprocessor register, privacy impact assessment where required, data-subject request runbook, incident/breach playbook and cross-border transfer review.
