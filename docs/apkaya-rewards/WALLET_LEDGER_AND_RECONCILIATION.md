# Wallet, Ledger and Reconciliation Specification

**Status:** Design specification. The current app has no production wallet, ledger, payment processing or custody. Release A wallet is sandbox/read-only.

## 1. Separate the economies

Never combine these into one generic balance:
- **Fiat/e-money balances:** claims against a regulated provider or custodian, only if legally and contractually supported.
- **Crypto assets:** chain-specific asset and network balances; token contract and decimals are explicit.
- **Reward points:** non-cash promotional units with separate terms and expiry.
- **Game currencies:** gameplay-only soft/premium currencies with independent issuance and sinks.
- **Simulated mining output:** simulation data only; never an asset or ledger liability.
- **Real mining allocations/rewards:** separate conditional service records, only after operator evidence and approvals.

A balance must always identify asset, unit, owner, status, source and applicable terms.

## 2. Double-entry ledger model

Use immutable journal transactions and entries. For every posted transaction, debits equal credits per asset. Use integer atomic units and explicit decimals. Do not use floating-point arithmetic for money or token amounts.

Minimum concepts:
- Ledger account: owner, asset, account purpose and status.
- Journal transaction: unique business reference, idempotency key, state and timestamps.
- Journal entry: account, debit/credit direction, atomic amount and asset.
- Hold: reserved amount that reduces availability without being a posted spend.
- Provider transaction: external ID, status, fee, amount, currency and settlement reference.
- Reconciliation batch and exception case.
- Reversal: a new compensating transaction; posted history is never edited.

Suggested balance views:
- Pending: awaiting confirmation/settlement.
- Available: settled and not held.
- Held: reserved for a pending operation or review.
- Withdrawable: available and permitted under country, risk, provider and account policy.
- Reversed/failed: history state, not spendable balance.

## 3. Posting lifecycle

1. Validate user, account, asset, country, limits, eligibility and risk.
2. Create an intent; do not credit a balance based on client input.
3. Obtain trusted provider or internal authorization evidence.
4. Verify provider signature/event and reconcile the expected amount, asset and reference.
5. Post balanced journal entries in one database transaction.
6. Enforce unique idempotency and provider event constraints.
7. Emit an outbox event for notifications/read models.
8. Reconcile against provider statements and settlement reports.
9. Quarantine differences and block affected payouts pending review.

## 4. Deposits and withdrawals (future gated scope)

Deposit:
- Create a server-side deposit intent with user, asset, provider, expiry and expected amount.
- Use provider-hosted/approved payment flow where possible.
- Credit only after trusted settlement state; pending authorization is not settlement.
- Handle underpayment, overpayment, expiry, refund and chargeback as explicit states.

Withdrawal:
- Require account verification and policy eligibility.
- Apply velocity, amount, destination, sanctions/fraud and available-balance checks.
- Place a hold before external payout.
- Require step-up authentication and additional approval above configured thresholds.
- Submit through an approved provider/custody adapter.
- Release hold on definitive failure; post settlement on verified completion.
- Never allow an operator to silently alter the destination or bypass limits.

## 5. Internal transfers (future gated scope)

If legally permitted:
- Atomic debit/credit journal posting in a single database transaction.
- Sender and recipient must be eligible and active.
- Enforce transfer limits, velocity, risk review, sanctions policy and account holds.
- Use recipient confirmation/identity policy where required.
- No direct balance mutation endpoint.
- Provide immutable receipts and dispute/correction workflow.
- Internal transfer must not be represented as an external bank or blockchain settlement.

## 6. Fees, FX and precision

- Each asset defines decimals, rounding mode, minimum/maximum, network and display precision.
- Store original amount, fee, net amount, currency and exchange-rate source/time separately.
- Never silently change a quoted amount or FX rate.
- Quote expiry and fee version must be visible to the user before confirmation.
- Finance must approve fee rules and accounting treatment.

## 7. Reconciliation

Daily or provider-defined reconciliation compares:
- Internal payment/withdrawal intents and journal postings.
- Provider transaction exports and settlement reports.
- Bank/custodian statements where applicable.
- Blockchain deposits/withdrawals and confirmation state where applicable.
- Fees, refunds, chargebacks, reversals and payout failures.

Exceptions are categorized: missing internal record, missing provider record, amount mismatch, currency mismatch, duplicate, fee mismatch, delayed settlement, reversal mismatch, chain reorg, or unknown external transaction.

Every exception has owner, severity, evidence, resolution, approval and audit record. Unresolved material exceptions block affected financial operations.

## 8. Controls and acceptance tests

- Ledger balances per asset after every posting.
- Duplicate request and webhook cannot double-credit/debit.
- Concurrent spends cannot overspend.
- Holds reduce available balance and expire/release safely.
- Reversal preserves original entry and creates compensating entries.
- Cross-user access is denied.
- Negative balances are impossible unless explicitly designed for a controlled treasury account.
- Provider statement mismatch creates an exception and alert.
- Restore/replay tests reproduce the same ledger state.

No real money movement until legal/provider approvals, custody model, ledger review, reconciliation, fraud operations, user disclosures and emergency pause are signed off.
