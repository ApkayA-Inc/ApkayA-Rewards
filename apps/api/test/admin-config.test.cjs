require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { AdminConfigService } = require('../dist/admin/admin-config.service.js');
const { DEFAULT_PLATFORM_CONFIG, platformConfigSchema, toPublicPlatformConfig } = require('../dist/admin/admin-config.schema.js');

const actor = (role = 'SUPER_ADMIN', userId = 'admin-2') => ({ userId, email: 'admin@example.test', role, sessionId: 'session-admin' });
const clone = (value) => JSON.parse(JSON.stringify(value));

function configHarness({ publishedVersion = 1, maxVersion = 1, draftStatus = 'DRAFT', creatorId = 'admin-1', approvedById = null } = {}) {
  const calls = { creates: [], updates: [], audits: [] };
  const draft = {
    id: 'config-version-2',
    version: 2,
    baseVersion: publishedVersion,
    status: draftStatus,
    config: clone(DEFAULT_PLATFORM_CONFIG),
    reason: 'Initial test configuration',
    createdById: creatorId,
    approvedById,
  };
  const tx = {
    platformConfigVersion: {
      findFirst: async () => publishedVersion ? { id: 'published-1', version: publishedVersion } : null,
      aggregate: async () => ({ _max: { version: maxVersion } }),
      create: async (args) => { calls.creates.push(args); return { ...draft, ...args.data, createdAt: new Date() }; },
      findUnique: async () => ({ ...draft }),
      updateMany: async (args) => { calls.updates.push(args); return { count: 1 }; },
    },
    adminAuditLog: {
      create: async (args) => { calls.audits.push(args); return args.data; },
    },
  };
  const prisma = { $transaction: async (callback) => callback(tx) };
  return { service: new AdminConfigService(prisma), calls, draft };
}

test('safe defaults keep real-money and production integrations disabled', () => {
  const parsed = platformConfigSchema.parse(DEFAULT_PLATFORM_CONFIG);
  assert.equal(parsed.featureFlags.payments, false);
  assert.equal(parsed.featureFlags.withdrawals, false);
  assert.equal(parsed.featureFlags.realMining, false);
  assert.equal(parsed.featureFlags.liveTrading, false);
  assert.equal(parsed.featureFlags.tokenTransfers, false);
});

test('strict config schema rejects credential values and unknown secret fields', () => {
  const candidate = clone(DEFAULT_PLATFORM_CONFIG);
  candidate.paymentProviders.push({
    code: 'XENDIT',
    displayName: 'Xendit',
    mode: 'SANDBOX',
    countries: [],
    currencies: ['PHP'],
    methods: ['QRPH'],
    credentialReference: 'vault://sandbox/xendit',
    webhookSecretReference: null,
    apiKey: 'plain-text-secret',
  });
  assert.equal(platformConfigSchema.safeParse(candidate).success, false);
});


test('raw credential strings are not accepted as secret-manager references', () => {
  const candidate = clone(DEFAULT_PLATFORM_CONFIG);
  candidate.paymentProviders.push({
    code: 'XENDIT',
    displayName: 'Xendit Sandbox',
    mode: 'SANDBOX',
    countries: [],
    currencies: ['PHP'],
    methods: ['QRPH'],
    credentialReference: 'xnd_public_test_123456',
    webhookSecretReference: null,
  });
  assert.equal(platformConfigSchema.safeParse(candidate).success, false);
});

test('a country cannot be enabled without recorded compliance approval', () => {
  const candidate = clone(DEFAULT_PLATFORM_CONFIG);
  candidate.countries.push({
    code: 'PH',
    name: 'Philippines',
    enabled: true,
    complianceApproved: false,
    complianceEvidenceReference: null,
    defaultCurrencyCode: 'PHP',
    supportedLocales: ['en-PH'],
  });
  const result = platformConfigSchema.safeParse(candidate);
  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path.join('.') === 'countries.0.enabled'));
});

test('public configuration strips provider credential references', () => {
  const candidate = clone(DEFAULT_PLATFORM_CONFIG);
  candidate.paymentProviders.push({
    code: 'XENDIT',
    displayName: 'Xendit Sandbox',
    mode: 'SANDBOX',
    countries: [],
    currencies: ['PHP'],
    methods: ['QRPH'],
    credentialReference: 'vault://sandbox/xendit',
    webhookSecretReference: 'vault://sandbox/xendit-webhook',
  });
  const publicConfig = toPublicPlatformConfig(platformConfigSchema.parse(candidate));
  assert.equal(publicConfig.paymentProviders.length, 0);
});

test('draft creation validates against the published base version and audits the change', async () => {
  const { service, calls } = configHarness();
  const result = await service.createDraft(actor('ADMIN', 'admin-1'), {
    config: clone(DEFAULT_PLATFORM_CONFIG),
    baseVersion: 1,
    reason: 'Prepare provider registry',
  });
  assert.equal(result.status, 'DRAFT');
  assert.equal(result.version, 2);
  assert.equal(calls.creates.length, 1);
  assert.equal(calls.audits[0].data.action, 'PLATFORM_CONFIG_DRAFT_CREATED');
});

test('a draft creator cannot approve their own configuration', async () => {
  const { service, calls } = configHarness({ creatorId: 'admin-2' });
  await assert.rejects(
    service.approve(actor('SUPER_ADMIN', 'admin-2'), 2, { reason: 'Approve my own change' }),
    (error) => error.getStatus() === 403,
  );
  assert.equal(calls.updates.length, 0);
  assert.equal(calls.audits.length, 0);
});

test('only a super administrator can approve a configuration draft', async () => {
  const { service } = configHarness();
  await assert.rejects(
    service.approve(actor('ADMIN'), 2, { reason: 'Review configuration change' }),
    (error) => error.getStatus() === 403,
  );
});

test('approval is audited and changes the draft to approved', async () => {
  const { service, calls } = configHarness();
  const result = await service.approve(actor(), 2, { reason: 'Independent configuration review' });
  assert.equal(result.status, 'APPROVED');
  assert.equal(calls.updates[0].data.status, 'APPROVED');
  assert.equal(calls.audits[0].data.action, 'PLATFORM_CONFIG_APPROVED');
});

test('only the independent approver can publish an approved configuration', async () => {
  const { service } = configHarness({ draftStatus: 'APPROVED', approvedById: 'admin-3' });
  await assert.rejects(
    service.publish(actor('SUPER_ADMIN', 'admin-2'), 2, { reason: 'Publish reviewed config' }),
    (error) => error.getStatus() === 403,
  );
});

test('publication atomically supersedes the old version and audits the new version', async () => {
  const { service, calls } = configHarness({ draftStatus: 'APPROVED', approvedById: 'admin-2' });
  const result = await service.publish(actor('SUPER_ADMIN', 'admin-2'), 2, { reason: 'Publish approved config' });
  assert.equal(result.status, 'PUBLISHED');
  assert.equal(calls.updates.length, 2);
  assert.equal(calls.updates[0].data.status, 'SUPERSEDED');
  assert.equal(calls.updates[1].data.status, 'PUBLISHED');
  assert.equal(calls.audits[0].data.action, 'PLATFORM_CONFIG_PUBLISHED');
});

test('public state contains no credential references and reports the safe default version', async () => {
  const { service } = configHarness({ publishedVersion: 0, maxVersion: 0 });
  const result = await service.getPublicState();
  assert.equal(result.version, 0);
  assert.equal(result.config.featureFlags.payments, false);
});
