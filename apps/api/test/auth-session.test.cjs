require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { hash } = require('bcryptjs');
const { AuthService } = require('../dist/auth/auth.service.js');

const digest = (value) => createHash('sha256').update(value).digest('hex');
const makeUser = async () => ({
  id: 'user_1',
  email: 'explorer@example.com',
  displayName: 'Explorer',
  role: 'USER',
  status: 'ACTIVE',
  emailVerifiedAt: new Date(),
  createdAt: new Date(),
  tokenVersion: 0,
  passwordHash: await hash('StrongPassword123!', 4),
});

const makeService = (prisma, user) => {
  const jwt = { signAsync: async (payload) => `access-${payload.sid}-v${payload.tokenVersion}` };
  const config = { get: (_key, fallback) => fallback ?? 4 };
  const email = { sendVerification: async () => {}, sendPasswordReset: async () => {} };
  return new AuthService(prisma, jwt, config, email);
};

test('login creates a server-side session and returns an opaque refresh token', async () => {
  const user = await makeUser();
  let createdSession;
  const prisma = {
    user: {
      findUnique: async () => user,
      update: async () => user,
    },
    authSession: {
      create: async ({ data }) => { createdSession = data; return { id: 'session_1' }; },
    },
  };
  const result = await makeService(prisma, user).login({
    email: user.email,
    password: 'StrongPassword123!',
  }, 'Unit Test Browser');

  assert.equal(result.accessToken, 'access-session_1-v0');
  assert.equal(result.tokenType, 'Bearer');
  assert.equal(typeof result.refreshToken, 'string');
  assert.equal(result.refreshToken.length > 30, true);
  assert.equal(createdSession.userId, user.id);
  assert.equal(createdSession.userAgent, 'Unit Test Browser');
  assert.equal(createdSession.refreshTokens.create.tokenHash, digest(result.refreshToken));
  assert.notEqual(createdSession.refreshTokens.create.tokenHash, result.refreshToken);
});

test('refresh rotates a single-use token and persists only the replacement hash', async () => {
  const user = await makeUser();
  const oldRaw = 'old-refresh-token-value';
  const expiresAt = new Date(Date.now() + 60_000);
  const existing = {
    id: 'refresh_1',
    tokenHash: digest(oldRaw),
    expiresAt,
    usedAt: null,
    revokedAt: null,
    session: {
      id: 'session_1',
      userId: user.id,
      expiresAt,
      revokedAt: null,
      user,
    },
  };
  let claimed = false;
  let replacement;
  let sessionUpdate;
  const prisma = {
    refreshToken: { findUnique: async () => existing },
    $transaction: async (callback) => callback({
      refreshToken: {
        updateMany: async () => { claimed = true; return { count: 1 }; },
        create: async ({ data }) => { replacement = data; return data; },
      },
      authSession: {
        update: async ({ data }) => { sessionUpdate = data; return data; },
      },
    }),
  };

  const result = await makeService(prisma, user).refresh(oldRaw, 'Updated Browser');

  assert.equal(claimed, true);
  assert.notEqual(result.refreshToken, oldRaw);
  assert.equal(replacement.tokenHash, digest(result.refreshToken));
  assert.notEqual(replacement.tokenHash, result.refreshToken);
  assert.equal(replacement.sessionId, 'session_1');
  assert.equal(sessionUpdate.userAgent, 'Updated Browser');
  assert.equal(result.accessToken, 'access-session_1-v0');
});

test('replaying a consumed refresh token revokes its complete session family', async () => {
  const user = await makeUser();
  const oldRaw = 'already-used-refresh-token';
  const existing = {
    id: 'refresh_1',
    tokenHash: digest(oldRaw),
    expiresAt: new Date(Date.now() + 60_000),
    usedAt: new Date(),
    revokedAt: null,
    session: { id: 'session_1', userId: user.id, user },
  };
  let sessionRevocation;
  let tokenRevocation;
  const prisma = {
    refreshToken: { findUnique: async () => existing },
    $transaction: async (callback) => callback({
      authSession: {
        updateMany: async ({ where, data }) => { sessionRevocation = { where, data }; return { count: 1 }; },
      },
      refreshToken: {
        updateMany: async ({ where, data }) => { tokenRevocation = { where, data }; return { count: 1 }; },
      },
    }),
  };

  await assert.rejects(
    () => makeService(prisma, user).refresh(oldRaw),
    (error) => typeof error.getStatus === 'function' && error.getStatus() === 401,
  );
  assert.equal(sessionRevocation.where.id, 'session_1');
  assert.equal(sessionRevocation.data.revokeReason, 'REFRESH_TOKEN_REUSE');
  assert.equal(tokenRevocation.where.sessionId, 'session_1');
});

test('password reset revokes active sessions and refresh tokens atomically', async () => {
  const user = await makeUser();
  const raw = 'password-reset-token';
  const resetToken = {
    id: 'reset_1',
    userId: user.id,
    tokenHash: digest(raw),
    expiresAt: new Date(Date.now() + 60_000),
    usedAt: null,
  };
  const calls = [];
  const prisma = {
    passwordResetToken: { findUnique: async () => resetToken },
    $transaction: async (callback) => callback({
      passwordResetToken: {
        updateMany: async (args) => { calls.push(['resetToken', args]); return { count: 1 }; },
      },
      user: {
        update: async (args) => { calls.push(['user', args]); return user; },
      },
      authSession: {
        updateMany: async (args) => { calls.push(['session', args]); return { count: 2 }; },
      },
      refreshToken: {
        updateMany: async (args) => { calls.push(['refresh', args]); return { count: 2 }; },
      },
    }),
  };

  const result = await makeService(prisma, user).resetPassword(raw, 'AnotherStrongPassword456!');
  assert.equal(result.reset, true);
  assert.equal(calls.find(([name]) => name === 'user')[1].data.tokenVersion.increment, 1);
  assert.equal(calls.find(([name]) => name === 'session')[1].data.revokeReason, 'PASSWORD_RESET');
  assert.equal(calls.find(([name]) => name === 'refresh')[1].where.session.is.userId, user.id);
});
