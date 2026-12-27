require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { UserRole, MissionApprovalStatus, MissionStatus, MissionCadence, MissionTrigger } = require('@prisma/client');
const { ForbiddenException, BadRequestException } = require('@nestjs/common');
const { AdminMissionsService } = require('../dist/admin/admin-missions.service.js');

const campaign = (overrides = {}) => ({
  id: 'campaign-1',
  slug: 'daily-check-in',
  title: 'Daily Check-in',
  description: 'Check in daily.',
  status: MissionStatus.PAUSED,
  approvalStatus: MissionApprovalStatus.PENDING_APPROVAL,
  cadence: MissionCadence.DAILY,
  trigger: MissionTrigger.DAILY_CHECK_IN,
  targetCount: 1,
  rewardAmount: 10n,
  budgetPoints: 1000n,
  issuedPoints: 0n,
  reservedPoints: 0n,
  createdByUserId: 'creator-1',
  approvedByUserId: null,
  approvedAt: null,
  startsAt: null,
  endsAt: null,
  createdAt: new Date('2026-12-27T00:00:00.000Z'),
  updatedAt: new Date('2026-12-27T00:00:00.000Z'),
  ...overrides,
});

const actor = (userId, role = UserRole.SUPER_ADMIN) => ({ userId, role });
const decision = { reason: 'Reviewed campaign budget and eligibility rules.' };

test('campaign approval is restricted to SUPER_ADMIN', async () => {
  let transactions = 0;
  const service = new AdminMissionsService({
    $transaction: async () => { transactions += 1; },
  });
  await assert.rejects(
    () => service.approve(actor('reviewer-1', UserRole.ADMIN), 'campaign-1', decision),
    (error) => error instanceof ForbiddenException,
  );
  assert.equal(transactions, 0);
});

test('campaign creator cannot approve their own campaign', async () => {
  let updates = 0;
  const service = new AdminMissionsService({
    $transaction: async (callback) => callback({
      mission: { findUnique: async () => campaign() },
      adminAuditLog: { create: async () => ({}) },
    }),
  });
  await assert.rejects(
    () => service.approve(actor('creator-1'), 'campaign-1', decision),
    (error) => error instanceof ForbiddenException,
  );
  assert.equal(updates, 0);
});

test('a different SUPER_ADMIN approves the pending campaign and writes an audit record', async () => {
  const calls = { where: null, data: null, audit: null };
  const before = campaign();
  const after = campaign({
    approvalStatus: MissionApprovalStatus.APPROVED,
    approvedByUserId: 'reviewer-2',
    approvedAt: new Date('2026-12-27T01:00:00.000Z'),
  });
  const service = new AdminMissionsService({
    $transaction: async (callback) => callback({
      mission: {
        findUnique: async () => before,
        updateMany: async ({ where, data }) => { calls.where = where; calls.data = data; return { count: 1 }; },
        findUniqueOrThrow: async () => after,
      },
      adminAuditLog: { create: async ({ data }) => { calls.audit = data; return {}; } },
    }),
  });

  const result = await service.approve(actor('reviewer-2'), 'campaign-1', decision);
  assert.equal(result.approvalStatus, MissionApprovalStatus.APPROVED);
  assert.equal(result.approvedByUserId, 'reviewer-2');
  assert.equal(calls.where.createdByUserId, 'creator-1');
  assert.equal(calls.data.approvedByUserId, 'reviewer-2');
  assert.equal(calls.audit.action, 'REWARD_CAMPAIGN_APPROVED');
  assert.equal(calls.audit.reason, decision.reason);
});

test('campaign cannot be approved when remaining budget is below one full reward', async () => {
  const underfunded = campaign({ budgetPoints: 100n, issuedPoints: 40n, reservedPoints: 55n, rewardAmount: 10n });
  let updates = 0;
  const service = new AdminMissionsService({
    $transaction: async (callback) => callback({
      mission: {
        findUnique: async () => underfunded,
        updateMany: async () => { updates += 1; return { count: 1 }; },
      },
      adminAuditLog: { create: async () => ({}) },
    }),
  });
  await assert.rejects(
    () => service.approve(actor('reviewer-3'), 'campaign-1', decision),
    (error) => error instanceof BadRequestException,
  );
  assert.equal(updates, 0);
});
