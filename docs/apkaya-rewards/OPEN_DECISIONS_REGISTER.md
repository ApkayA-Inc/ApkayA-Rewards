# ApkayA Rewards — Open Decisions Register

This register prevents proposals from silently becoming product commitments. Update status only when the authorized owner records a decision and evidence.

## Status definitions

- **Open:** no decision made.
- **Researching:** options being evaluated.
- **Proposed:** recommendation exists but is not approved.
- **Approved:** owner has explicitly accepted the decision.
- **Blocked:** decision cannot be made until a dependency is resolved.
- **Deferred:** intentionally moved to a later release.
- **Rejected:** option considered and declined.

## Product and operating model

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-001 | First launch country/countries | Open | Legal, provider, language, tax, data and app-store rules | Product + legal |
| D-002 | Legal entity and contracting operator | Open | Merchant onboarding, liability and customer terms | Founder + counsel |
| D-003 | Release A exact public promise | Proposed non-financial MVP | Determines what can be launched safely | Product approval |
| D-004 | Revenue mix and reward funding budget | Open | Reward sustainability and runway | Finance + product |
| D-005 | User eligibility and age policy | Open | Privacy, ads, game monetization and safeguarding | Product + legal |
| D-006 | Support hours, channels and escalation | Open | Customer operations and disputes | Operations |

## Identity and communications

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-010 | Email, phone, or both for registration | Open | Auth UX and vendor selection | Product |
| D-011 | Verification requirements and MFA policy | Proposed secure baseline | Account recovery and fraud | Security + product |
| D-012 | Email delivery vendor | Unselected | Verification and transactional mail | Engineering + ops |
| D-013 | SMS/OTP vendor | Unselected | Country coverage, cost and abuse | Engineering + ops |
| D-014 | Session architecture and auth library | Proposed | Backend design and web/mobile integration | Engineering |

## Payments and wallet

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-020 | Custody model: display-only, partner-hosted, non-custodial, or custodial | Open | Legal and architecture blocker | Product + legal |
| D-021 | Payment provider and permitted merchant use case | Xendit candidate; Test/Demo account exists, but merchant activation was declined during KYC review | Production activation is not approved; need a provider strategy that is legally eligible for the actual model | Founder + finance + legal + provider |
| D-022 | Fiat/e-wallet currencies and countries | Open | Asset catalogue and settlement | Product + finance |
| D-023 | Internal user-to-user transfers allowed? | Open | Potential money transmission/custody obligations | Legal |
| D-024 | Fees, limits, holds, refunds and disputes | Open | User terms and ledger | Finance + ops |
| D-025 | Crypto custody and withdrawal model | Open | Key management, screening and regulation | Legal + security |

## Rewards and advertising

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-030 | Reward points redeemable or non-redeemable at launch | Proposed sandbox non-redeemable | Liability and terms | Product + legal |
| D-031 | Reward funding source and campaign budgets | Open | Sustainability | Finance |
| D-032 | Ad/offer providers and allowed incentivized formats | Unselected | Provider policy and revenue | Product + provider |
| D-033 | Referral eligibility and anti-abuse policy | Open | Fraud exposure | Product + security |
| D-034 | Reward expiry and reversal rules | Open | Customer fairness and accounting | Product + legal |

## Mining and APKYA

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-040 | Real mining operator and evidence package | Open | Must prove actual service and economics | Product + independent reviewer |
| D-041 | Mining pricing, capacity allocation and payout method | Open | User rights and unit economics | Finance + operator |
| D-042 | APKYA legal classification and rights | Open | Determines if/when issuance is lawful | Qualified counsel |
| D-043 | APKYA chain, standard, supply and tokenomics | Open | Contract, audit and governance | Product + engineering + counsel |
| D-044 | Custody, transferability, redemption and market access | Open | Major legal/security dependency | Counsel + custody provider |
| D-045 | NFT utility and marketplace scope | Deferred | Adds custody, marketplace and consumer risks | Product + counsel |

## Technology and delivery

| ID | Decision required | Current state | Why it matters | Owner / evidence needed |
|---|---|---|---|---|
| D-050 | Backend framework | NestJS proposed | API implementation | Engineering approval |
| D-051 | ORM and migration tool | Prisma or TypeORM proposed; unresolved | Schema and developer workflow | Engineering approval |
| D-052 | Hosting provider, cloud and data region | Unselected | Security, compliance and cost | Engineering + ops |
| D-053 | Email/SMS/analytics/error monitoring vendors | Unselected | External services and keys | Engineering + privacy |
| D-054 | Mobile framework | Unselected | Skills, performance and maintenance | Engineering spike |
| D-055 | Game engine | Unity or Godot proposed; unresolved | Client runtime and production pipeline | Game lead |
| D-056 | Blockchain RPC/custody provider | Unselected / deferred | Future chain access and signing | Security + engineering |

## Approval rule

A decision becomes **Approved** only when the record includes: chosen option, alternatives considered, rationale, approver, date, affected documents, implementation impact, vendor/legal evidence where applicable, and revisit trigger. Until then, implementation must use a safe reversible default or remain disabled.

## Immediate decision workshop

Resolve in this order:
1. Launch country, legal entity and first-release scope.
2. Identity and verification model.
3. Hosting/data region and backend stack.
4. Email provider and initial notification channel.
5. Whether Release A remains entirely non-financial and sandbox-only.
6. Provider shortlist for future payments and written permitted-use review.
7. Reward funding model and advertising rules.
8. Mining and APKYA remain separate feasibility decisions, not MVP dependencies.
