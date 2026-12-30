require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, createHash } = require('node:crypto');
const { hash } = require('bcryptjs');
const { MfaService } = require('../dist/auth/mfa.service.js');

const digest = (value) => createHash('sha256').update(value).digest('hex');

const createService = (prisma = {}) => {
  const key = randomBytes(32).toString('base64');
  return {
    service: new MfaService(prisma, { get: (name) => name === 'MFA_ENCRYPTION_KEY' ? key : undefined }),
    key,
  };
};

test('MFA secret encryption uses authenticated encryption and round-trips', () => {
  const { service } = createService();
  const secret = service.newSecret();
  const encrypted = service.encrypt(secret);
  assert.notEqual(encrypted, secret);
  assert.equal(service.decrypt(encrypted), secret);
});

test('MFA secret decryption rejects tampered ciphertext', () => {
  const { service } = createService();
  const encrypted = service.encrypt(service.newSecret());
  const [iv, tag, payload] = encrypted.split('.');
  const replacement = (payload[0] === 'A' ? 'B' : 'A') + payload.slice(1);
  assert.throws(() => service.decrypt([iv, tag, replacement].join('.')));
});

test('recovery-code rotation issues ten 80-bit codes and stores only hashes', async () => {
  let user;
  const calls = [];
  const prisma = {
    user: { findUnique: async () => user },
    $transaction: async (callback) => callback({
      user: {
        updateMany: async ({ where, data }) => {
          calls.push(['counter', where, data]);
          user.mfaLastCounter = data.mfaLastCounter;
          return { count: 1 };
        },
      },
      mfaRecoveryCode: {
        deleteMany: async (args) => { calls.push(['delete', args]); return { count: 10 }; },
        createMany: async ({ data }) => { calls.push(['create', data]); return { count: data.length }; },
      },
    }),
  };
  const { service } = createService(prisma);
  const secret = service.newSecret();
  user = {
    id: 'user_1',
    passwordHash: await hash('StrongPassword123!', 4),
    mfaEnabledAt: new Date(),
    mfaSecretCiphertext: service.encrypt(secret),
    mfaLastCounter: null,
  };

  const result = await service.rotateRecoveryCodes('user_1', 'StrongPassword123!', service.totp(secret));
  assert.equal(result.recoveryCodes.length, 10);
  assert.equal(result.recoveryCodes.every((code) => /^[A-F0-9]{20}$/.test(code)), true);
  const stored = calls.find(([name]) => name === 'create')[1];
  assert.equal(stored.length, 10);
  for (let index = 0; index < stored.length; index += 1) {
    assert.equal(stored[index].codeHash, digest(result.recoveryCodes[index]));
    assert.notEqual(stored[index].codeHash, result.recoveryCodes[index]);
  }
  assert.equal(calls.some(([name]) => name === 'delete'), true);
});
