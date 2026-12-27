require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  UserRole, RewardLedgerType, RewardReversalRequestStatus,
  RewardFraudCaseCategory, RewardFraudCaseSeverity, RewardFraudCaseStatus,
} = require('@prisma/client');
const { ForbiddenException, BadRequestException } = require('@nestjs/common');
const { AdminRewardRiskService } = require('../dist/admin/admin-reward-risk.service.js');

const actor = (userId, role = UserRole.SUPER_ADMIN) => ({ userId, role });
const source = (overrides = {}) => ({
  id: 'ledger-credit-1', userId: 'user-1', accountId: 'account-1', missionId: 'mission-1',
  type: RewardLedgerType.MISSION_CLAIM, amount: 50n, balanceAfter: 50n,
  idempotencyKey: 'mission-claim:progress-1', description: 'Daily check-in',
  metadata: null, expiresAt: new Date('2026-12-01T00:00:00.000Z'),
  reversesEntryId: null, createdAt: new Date('2026-11-01T00:00:00.000Z'),
  ...overrides,
});
const request = (overrides = {}) => ({
  id: 'reversal-1', sourceEntryId: 'ledger-credit-1', caseId: null, amount: 20n,
  status: RewardReversalRequestStatus.PENDING_APPROVAL, reason: 'Confirmed duplicate credit.',
  decisionReason: null, requestedByUserId: 'admin-1', reviewedByUserId: null,
  appliedLedgerEntryId: null, idempotencyKey: 'reverse-credit-1',
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  updatedAt: new Date('2026-12-20T00:00:00.000Z'), reviewedAt: null,
  ...overrides,
});

test('reversal approval requires a different SUPER_ADMIN from the requester', async () => {
  const pending = request({ requestedByUserId: 'reviewer-1' });
  const service = new AdminRewardRiskService({
    $transaction: async (callback) => callback({
      rewardReversalRequest: { findUnique: async () => pending },
      $queryRaw: async () => [],
    }),
  });
  await assert.rejects(
    () => service.approveReversal(actor('reviewer-1'), pending.id, { reason: 'Independent review complete.' }),
    (error) => error instanceof ForbiddenException,
  );
});

test('reversal request cannot reserve more than the source credit after pending requests', async () => {
  const service = new AdminRewardRiskService({
    $transaction: async (callback) => callback({
      $queryRaw: async () => [{ id: 'ledger-credit-1' }],
      rewardLedgerEntry: {
        findUnique: async () => source(),
        aggregate: async () => ({ _sum: { amount: 0n } }),
      },
      rewardReversalRequest: {
        aggregate: async () => ({ _sum: { amount: 45n } }),
      },
    }),
  });
  await assert.rejects(
    () => service.createReversalRequest(actor('admin-2', UserRole.ADMIN), {
      sourceEntryId: 'ledger-credit-1', amount: '10',
      reason: 'Duplicate reward credit confirmed.', idempotencyKey: 'reverse-credit-2',
    }),
    (error) => error instanceof BadRequestException,
  );
});

test('expired reward with insufficient account balance is escalated to a fraud case', async () => {
  const now = new Date('2026-12-27T00:00:00.000Z');
  const expired = source({ expiresAt: new Date('2026-12-01T00:00:00.000Z') });
  let caseCreated;
  const service = new AdminRewardRiskService({
    rewardLedgerEntry: { findMany: async () => [{ id: expired.id }] },
    $transaction: async (callback) => callback({
      $queryRaw: async () => [{ id: expired.id }],
      rewardLedgerEntry: {
        findUnique: async ({ where }) => where.idempotencyKey ? null : expired,
        aggregate: async () => ({ _sum: { amount: 0n } }),
      },
      rewardReversalRequest: { aggregate: async () => ({ _sum: { amount: 0n } }) },
      rewardAccount: { findUnique: async () => ({ id: 'account-1', pointsBalance: 5n }) },
      rewardFraudCase: {
        findUnique: async () => null,
        create: async ({ data }) => {
          caseCreated = data;
          return {
            id: 'case-1', userId: data.userId, status: RewardFraudCaseStatus.OPEN,
            severity: data.severity, category: data.category, summary: data.summary,
            assignedToUserId: null, createdByUserId: data.createdByUserId,
            resolvedByUserId: null, resolutionNotes: null,
            createdAt: now, updatedAt: now, resolvedAt: null,
          };
        },
      },
      adminAuditLog: { create: async () => ({}) },
    }),
  });

  const result = await service.processExpiredRewards(actor('super-admin-1'), 'Run the configured reward expiry batch.', 10);
  assert.equal(result.reviewRequired, 1);
  assert.equal(result.processed, 0);
  assert.equal(caseCreated.category, RewardFraudCaseCategory.EXPIRY_BALANCE_SHORTFALL);
  assert.equal(caseCreated.severity, RewardFraudCaseSeverity.HIGH);
  assert.equal(caseCreated.dedupeKey, 'expiry-shortfall:ledger-credit-1');
});

test('expired reward is reversed with an immutable compensating ledger entry', async () => {
  const now = new Date('2026-12-27T00:00:00.000Z');
  const expired = source();
  let ledgerData;
  let balanceUpdate;
  const service = new AdminRewardRiskService({
    rewardLedgerEntry: { findMany: async () => [{ id: expired.id }] },
    $transaction: async (callback) => callback({
      $queryRaw: async () => [{ id: expired.id }],
      rewardLedgerEntry: {
        findUnique: async ({ where }) => where.idempotencyKey ? null : expired,
        aggregate: async () => ({ _sum: { amount: 0n } }),
        create: async ({ data }) => {
          ledgerData = data;
          return { id: 'expiry-reversal-1', ...data };
        },
      },
      rewardReversalRequest: { aggregate: async () => ({ _sum: { amount: 0n } }) },
      rewardAccount: {
        findUnique: async () => ({ id: 'account-1', pointsBalance: 100n }),
        updateMany: async ({ data }) => { balanceUpdate = data; return { count: 1 }; },
        findUniqueOrThrow: async () => ({ id: 'account-1', pointsBalance: 50n }),
      },
      adminAuditLog: { create: async () => ({}) },
    }),
  });

  const result = await service.processExpiredRewards(actor('super-admin-1'), 10);
  assert.equal(result.processed, 1);
  assert.equal(ledgerData.type, RewardLedgerType.REVERSAL);
  assert.equal(ledgerData.amount, -50n);
  assert.equal(ledgerData.reversesEntryId, expired.id);
  assert.equal(ledgerData.idempotencyKey, 'reward-expiry:ledger-credit-1');
  assert.deepEqual(balanceUpdate, { pointsBalance: { decrement: 50n } });
});
