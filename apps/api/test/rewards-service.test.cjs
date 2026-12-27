require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { Prisma, MissionCadence, MissionTrigger, RewardLedgerType } = require('@prisma/client');
const { RewardsService } = require('../dist/rewards/rewards.service.js');

const mission = (overrides = {}) => ({
  id: 'mission-1',
  slug: 'daily-check-in',
  title: 'Daily Check-in',
  description: 'Check in once per day.',
  status: 'ACTIVE',
  approvalStatus: 'APPROVED',
  budgetPoints: 1000n,
  issuedPoints: 0n,
  reservedPoints: 0n,
  cadence: MissionCadence.DAILY,
  trigger: MissionTrigger.DAILY_CHECK_IN,
  targetCount: 1,
  rewardAmount: 10n,
  startsAt: null,
  endsAt: null,
  ...overrides,
});

const progress = (overrides = {}) => ({
  id: 'progress-1',
  userId: 'user-1',
  missionId: 'mission-1',
  periodKey: '2026-12-27',
  progress: 1,
  rewardAmountSnapshot: 10n,
  rewardExpiresAtSnapshot: null,
  completedAt: new Date('2026-12-27T00:00:00.000Z'),
  claimedAt: null,
  createdAt: new Date('2026-12-27T00:00:00.000Z'),
  ...overrides,
});

const uniqueError = () => new Prisma.PrismaClientKnownRequestError(
  'Unique constraint failed',
  { code: 'P2002', clientVersion: 'test' },
);

test('overview serializes BIGINT points and labels the economy as non-redeemable', async () => {
  const prisma = {
    rewardAccount: { upsert: async () => ({ pointsBalance: 9007199254740993n }) },
    mission: { findMany: async () => [mission()] },
    missionProgress: { findMany: async () => [progress()] },
    rewardLedgerEntry: {
      findMany: async () => [{
        id: 'entry-1',
        type: RewardLedgerType.MISSION_CLAIM,
        amount: 10n,
        balanceAfter: 9007199254740993n,
        description: 'Mission reward',
        createdAt: new Date('2026-12-27T00:01:00.000Z'),
      }],
    },
  };

  const result = await new RewardsService(prisma).getOverview('user-1');

  assert.equal(result.economy, 'NON_REDEEMABLE_POINTS');
  assert.equal(result.pointsBalance, '9007199254740993');
  assert.equal(result.missions[0].rewardAmount, '10');
  assert.equal(result.missions[0].canClaim, true);
  assert.equal(result.recentEntries[0].amount, '10');
  assert.equal(result.recentEntries[0].balanceAfter, '9007199254740993');
});

test('overview returns an empty mission list without querying progress rows', async () => {
  let progressQueries = 0;
  const prisma = {
    rewardAccount: { upsert: async () => ({ pointsBalance: 0n }) },
    mission: { findMany: async () => [] },
    missionProgress: { findMany: async () => { progressQueries += 1; return []; } },
    rewardLedgerEntry: { findMany: async () => [] },
  };

  const result = await new RewardsService(prisma).getOverview('user-1');
  assert.equal(result.missions.length, 0);
  assert.equal(progressQueries, 0);
});

test('daily check-in records one completed UTC-day progress row using the server reward snapshot', async () => {
  const calls = { progress: [], reservationSql: '', reservationValues: [] };
  const expirySnapshot = new Date('2027-01-15T00:00:00.000Z');
  const prisma = {
    mission: { findFirst: async () => mission({ rewardAmount: 25n, rewardExpiresAt: expirySnapshot }) },
    $transaction: async (callback) => callback({
      $queryRaw: async (strings, ...values) => { calls.reservationSql = strings.join('?'); calls.reservationValues = values; return [{ id: 'mission-1' }]; },
      missionProgress: {
        create: async ({ data }) => {
          calls.progress.push(data);
          return { completedAt: data.completedAt };
        },
      },
    }),
  };

  const result = await new RewardsService(prisma).checkIn('user-1');
  assert.equal(result.success, true);
  assert.equal(result.alreadyCheckedIn, false);
  assert.equal(result.missionId, 'mission-1');
  assert.equal(calls.progress.length, 1);
  assert.equal(calls.progress[0].userId, 'user-1');
  assert.equal(calls.progress[0].progress, 1);
  assert.equal(calls.progress[0].rewardAmountSnapshot, 25n);
  assert.equal(calls.progress[0].rewardExpiresAtSnapshot, expirySnapshot);
  assert.match(calls.progress[0].periodKey, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(calls.reservationSql, /reservedPoints/);
  assert.match(calls.reservationSql, /budgetPoints/);
  assert.deepEqual(calls.reservationValues.slice(0, 4), [25n, 25n, 'mission-1', 25n]);
});

test('daily check-in does not create progress when no campaign budget can be reserved', async () => {
  let progressCreates = 0;
  const service = new RewardsService({
    mission: { findFirst: async () => mission() },
    $transaction: async (callback) => callback({
      $queryRaw: async () => [],
      missionProgress: { create: async () => { progressCreates += 1; } },
    }),
  });
  await assert.rejects(
    () => service.checkIn('user-1'),
    (error) => error.getStatus() === 400,
  );
  assert.equal(progressCreates, 0);
});

test('daily check-in returns an idempotent response when the UTC-day row already exists', async () => {
  const existingDate = new Date('2026-12-27T00:00:00.000Z');
  const prisma = {
    mission: { findFirst: async () => mission() },
    $transaction: async (callback) => callback({
      $queryRaw: async () => [{ id: 'mission-1' }],
      missionProgress: { create: async () => { throw uniqueError(); } },
    }),
    missionProgress: { findUnique: async () => ({ completedAt: existingDate }) },
  };

  const result = await new RewardsService(prisma).checkIn('user-1');
  assert.equal(result.success, true);
  assert.equal(result.alreadyCheckedIn, true);
  assert.equal(result.completedAt, existingDate);
});

test('daily check-in fails closed when no active check-in mission exists', async () => {
  const service = new RewardsService({ mission: { findFirst: async () => null } });
  await assert.rejects(
    () => service.checkIn('user-1'),
    (error) => error.getStatus() === 404,
  );
});

test('claim credits only the snapshotted server amount and writes a matching immutable ledger entry', async () => {
  const calls = { progressLock: [], account: [], ledger: [], budgetSql: '', budgetValues: [] };
  const expirySnapshot = new Date('2027-01-15T00:00:00.000Z');
  const earned = progress({ rewardAmountSnapshot: 37n, rewardExpiresAtSnapshot: expirySnapshot });
  const prisma = {
    mission: { findUnique: async () => mission({ title: 'Daily Check-in', rewardExpiresAt: new Date('2027-02-01T00:00:00.000Z') }) },
    missionProgress: { findFirst: async () => earned },
    $transaction: async (callback) => callback({
      $queryRaw: async (strings, ...values) => { calls.budgetSql = strings.join('?'); calls.budgetValues = values; return [{ id: 'mission-1' }]; },
      missionProgress: {
        updateMany: async (args) => { calls.progressLock.push(args); return { count: 1 }; },
      },
      rewardAccount: {
        upsert: async (args) => {
          calls.account.push(args);
          return { id: 'reward-account-1', pointsBalance: 137n };
        },
      },
      rewardLedgerEntry: {
        create: async ({ data }) => {
          calls.ledger.push(data);
          return { amount: data.amount, balanceAfter: data.balanceAfter, createdAt: new Date('2026-12-27T01:00:00.000Z') };
        },
      },
    }),
  };

  const result = await new RewardsService(prisma).claimMission('user-1', 'mission-1');
  assert.equal(result.success, true);
  assert.equal(result.economy, 'NON_REDEEMABLE_POINTS');
  assert.equal(result.amount, '37');
  assert.equal(result.pointsBalance, '137');
  assert.match(calls.budgetSql, /issuedPoints/);
  assert.match(calls.budgetSql, /reservedPoints/);
  assert.match(calls.budgetSql, /budgetPoints/);
  assert.match(calls.budgetSql, /PAUSED/);
  assert.deepEqual(calls.budgetValues, [37n, 37n, 37n, 'mission-1', 37n]);
  assert.equal(calls.progressLock[0].where.id, 'progress-1');
  assert.equal(calls.progressLock[0].data.claimedAt instanceof Date, true);
  assert.equal(calls.account[0].update.pointsBalance.increment, 37n);
  assert.equal(calls.ledger[0].amount, 37n);
  assert.equal(calls.ledger[0].balanceAfter, 137n);
  assert.equal(calls.ledger[0].idempotencyKey, 'mission-claim:progress-1');
  assert.equal(calls.ledger[0].expiresAt, expirySnapshot);
});

test('claim fails closed when the earned reward has no budget reservation', async () => {
  let accountWrites = 0;
  let ledgerWrites = 0;
  const service = new RewardsService({
    mission: { findUnique: async () => mission() },
    missionProgress: { findFirst: async () => progress({ rewardAmountSnapshot: 37n }) },
    $transaction: async (callback) => callback({
      missionProgress: { updateMany: async () => ({ count: 1 }) },
      $queryRaw: async () => [],
      rewardAccount: { upsert: async () => { accountWrites += 1; } },
      rewardLedgerEntry: { create: async () => { ledgerWrites += 1; } },
    }),
  });
  await assert.rejects(
    () => service.claimMission('user-1', 'mission-1'),
    (error) => error.getStatus() === 400,
  );
  assert.equal(accountWrites, 0);
  assert.equal(ledgerWrites, 0);
});

test('claim rejects an unknown mission', async () => {
  const service = new RewardsService({
    mission: { findUnique: async () => null },
  });
  await assert.rejects(
    () => service.claimMission('user-1', 'missing'),
    (error) => error.getStatus() === 404,
  );
});

test('claim rejects incomplete missions without opening a ledger transaction', async () => {
  let transactions = 0;
  const service = new RewardsService({
    mission: { findUnique: async () => mission() },
    missionProgress: {
      findFirst: async () => null,
    },
    rewardLedgerEntry: { findUnique: async () => null },
  });
  service.prisma.$transaction = async () => { transactions += 1; };
  await assert.rejects(
    () => service.claimMission('user-1', 'mission-1'),
    (error) => error.getStatus() === 400,
  );
  assert.equal(transactions, 0);
});

test('repeat claim returns the original ledger result without crediting the account again', async () => {
  const claimedAt = new Date('2026-12-27T02:00:00.000Z');
  let transactions = 0;
  const service = new RewardsService({
    mission: { findUnique: async () => mission() },
    missionProgress: {
      findFirst: (() => {
        let lookup = 0;
        return async () => (++lookup === 1 ? null : progress({ claimedAt }));
      })(),
    },
    rewardLedgerEntry: {
      findUnique: async () => ({
        amount: 10n,
        balanceAfter: 110n,
        createdAt: claimedAt,
      }),
    },
    $transaction: async () => { transactions += 1; },
  });

  const result = await service.claimMission('user-1', 'mission-1');
  assert.equal(result.success, true);
  assert.equal(result.alreadyClaimed, true);
  assert.equal(result.amount, '10');
  assert.equal(result.pointsBalance, '110');
  assert.equal(result.claimedAt, claimedAt);
  assert.equal(transactions, 0);
});

test('concurrent claim loser reads the winner ledger row and does not issue another credit', async () => {
  const claimedAt = new Date('2026-12-27T03:00:00.000Z');
  let accountWrites = 0;
  const service = new RewardsService({
    mission: { findUnique: async () => mission() },
    missionProgress: { findFirst: async () => progress() },
    $transaction: async (callback) => callback({
      $queryRaw: async () => [{ id: 'mission-1' }],
      missionProgress: { updateMany: async () => ({ count: 0 }) },
      rewardLedgerEntry: {
        findUnique: async () => ({
          amount: 10n,
          balanceAfter: 120n,
          createdAt: claimedAt,
        }),
      },
      rewardAccount: { upsert: async () => { accountWrites += 1; } },
    }),
  });

  const result = await service.claimMission('user-1', 'mission-1');
  assert.equal(result.alreadyClaimed, true);
  assert.equal(result.amount, '10');
  assert.equal(result.pointsBalance, '120');
  assert.equal(accountWrites, 0);
});
