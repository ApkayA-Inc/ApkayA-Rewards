require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { AdminUsersService } = require('../dist/admin/admin-users.service.js');

const actor = (role = 'SUPER_ADMIN', userId = 'admin-1') => ({ userId, email: 'admin@example.test', role, sessionId: 'admin-session' });
const target = (overrides = {}) => ({
  id: 'user-1',
  email: 'user@example.test',
  displayName: 'Test User',
  role: 'USER',
  status: 'ACTIVE',
  emailVerifiedAt: new Date('2026-01-01T00:00:00.000Z'),
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  lastLoginAt: null,
  tokenVersion: 0,
  ...overrides,
});

function harness(user = target(), forcedUpdateCount = 1) {
  const calls = { userUpdate: [], sessionUpdate: [], refreshUpdate: [], audits: [] };
  const tx = {
    user: {
      findUnique: async () => ({ ...user }),
      updateMany: async (args) => {
        calls.userUpdate.push(args);
        if (forcedUpdateCount !== 1) return { count: forcedUpdateCount };
        if (args.where.id !== user.id || args.where.role !== user.role || args.where.status !== user.status || args.where.tokenVersion !== user.tokenVersion) return { count: 0 };
        Object.assign(user, { ...args.data, tokenVersion: user.tokenVersion + (args.data.tokenVersion?.increment || 0) });
        return { count: 1 };
      },
    },
    authSession: {
      findMany: async () => [{ id: 'session-1' }],
      updateMany: async (args) => { calls.sessionUpdate.push(args); return { count: 1 }; },
    },
    refreshToken: {
      updateMany: async (args) => { calls.refreshUpdate.push(args); return { count: 1 }; },
    },
    adminAuditLog: {
      create: async (args) => { calls.audits.push(args); return args.data; },
    },
  };
  const prisma = { $transaction: async (callback) => callback(tx) };
  return { service: new AdminUsersService(prisma), calls };
}

test('only super administrators can change account roles', async () => {
  const { service } = harness();
  await assert.rejects(
    service.changeRole(actor('ADMIN'), 'user-1', 'SUPPORT', 'Support coverage'),
    (error) => error.getStatus() === 403,
  );
});

test('the API never grants SUPER_ADMIN through user management', async () => {
  const { service } = harness();
  await assert.rejects(
    service.changeRole(actor(), 'user-1', 'SUPER_ADMIN', 'Elevate operator'),
    (error) => error.getStatus() === 403,
  );
});

test('administrators cannot change their own account', async () => {
  const { service } = harness(target({ id: 'admin-1', role: 'SUPER_ADMIN' }));
  await assert.rejects(
    service.suspend(actor(), 'admin-1', 'Self suspend test'),
    (error) => error.getStatus() === 403,
  );
});

test('suspension increments token version, revokes sessions and writes an audit record', async () => {
  const { service, calls } = harness();
  const result = await service.suspend(actor(), 'user-1', 'Abuse investigation');
  assert.equal(result.status, 'SUSPENDED');
  assert.equal(result.role, 'USER');
  assert.equal(calls.userUpdate[0].data.tokenVersion.increment, 1);
  assert.equal(calls.sessionUpdate.length, 1);
  assert.equal(calls.refreshUpdate.length, 1);
  assert.equal(calls.audits[0].data.action, 'USER_SUSPENDED');
  assert.equal(calls.audits[0].data.reason, 'Abuse investigation');
});

test('closed accounts cannot be reactivated', async () => {
  const { service, calls } = harness(target({ status: 'CLOSED' }));
  await assert.rejects(
    service.reactivate(actor(), 'user-1', 'Reopen account'),
    (error) => error.getStatus() === 400,
  );
  assert.equal(calls.userUpdate.length, 0);
  assert.equal(calls.audits.length, 0);
});

test('an ADMIN cannot suspend another ADMIN account', async () => {
  const { service } = harness(target({ role: 'ADMIN' }));
  await assert.rejects(
    service.suspend(actor('ADMIN'), 'user-1', 'Policy enforcement'),
    (error) => error.getStatus() === 403,
  );
});

test('role changes revoke sessions and write before/after audit snapshots', async () => {
  const { service, calls } = harness();
  const result = await service.changeRole(actor(), 'user-1', 'SUPPORT', 'Support team assignment');
  assert.equal(result.role, 'SUPPORT');
  assert.equal(calls.userUpdate[0].data.role, 'SUPPORT');
  assert.equal(calls.sessionUpdate.length, 1);
  assert.equal(calls.refreshUpdate.length, 1);
  assert.equal(calls.audits[0].data.action, 'USER_ROLE_CHANGED');
  assert.equal(calls.audits[0].data.before.role, 'USER');
  assert.equal(calls.audits[0].data.after.role, 'SUPPORT');
});

test('a concurrent account update is rejected without writing an audit event', async () => {
  const { service, calls } = harness(target(), 0);
  await assert.rejects(
    service.suspend(actor(), 'user-1', 'Concurrent action test'),
    (error) => error.getStatus() === 409,
  );
  assert.equal(calls.sessionUpdate.length, 0);
  assert.equal(calls.audits.length, 0);
});
