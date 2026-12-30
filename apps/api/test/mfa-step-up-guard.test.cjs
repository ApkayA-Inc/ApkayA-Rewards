require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { MfaStepUpGuard } = require('../dist/auth/mfa-step-up.guard.js');

const contextFor = (user = { userId: 'user_1', sessionId: 'session_1' }) => ({
  switchToHttp: () => ({ getRequest: () => ({ user }) }),
});

test('MFA step-up guard rejects an administrator account without MFA enrollment', async () => {
  const prisma = {
    authSession: {
      findFirst: async () => ({
        mfaVerifiedAt: new Date(),
        user: { mfaEnabledAt: null },
      }),
    },
  };
  const guard = new MfaStepUpGuard(prisma);
  await assert.rejects(
    () => guard.canActivate(contextFor()),
    (error) => typeof error.getStatus === 'function' && error.getStatus() === 403,
  );
});

test('MFA step-up guard rejects a session without recent step-up verification', async () => {
  const prisma = {
    authSession: {
      findFirst: async () => ({
        mfaVerifiedAt: new Date(Date.now() - 6 * 60 * 1000),
        user: { mfaEnabledAt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      }),
    },
  };
  const guard = new MfaStepUpGuard(prisma);
  await assert.rejects(
    () => guard.canActivate(contextFor()),
    (error) => typeof error.getStatus === 'function' && error.getStatus() === 403,
  );
});

test('MFA step-up guard permits an enrolled account with a recent verified session', async () => {
  const prisma = {
    authSession: {
      findFirst: async ({ where }) => {
        assert.equal(where.id, 'session_1');
        assert.equal(where.userId, 'user_1');
        return {
          mfaVerifiedAt: new Date(Date.now() - 60_000),
          user: { mfaEnabledAt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        };
      },
    },
  };
  const guard = new MfaStepUpGuard(prisma);
  assert.equal(await guard.canActivate(contextFor()), true);
});

test('MFA step-up guard rejects a missing authenticated session identity', async () => {
  const guard = new MfaStepUpGuard({ authSession: { findFirst: async () => null } });
  await assert.rejects(
    () => guard.canActivate(contextFor({ userId: 'user_1' })),
    (error) => typeof error.getStatus === 'function' && error.getStatus() === 403,
  );
});
