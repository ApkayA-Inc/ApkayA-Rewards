require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { PromotionsService } = require('../dist/promotions/promotions.service.js');
const { BadRequestException, ForbiddenException } = require('@nestjs/common');
const { UserRole, UserStatus, PromotionCampaignStatus } = require('@prisma/client');

const actor = { userId: 'creator-1', email: 'creator@example.test', role: UserRole.USER, sessionId: 'session-1' };
const dto = (overrides = {}) => ({
  title: 'My educational video', description: 'A creator-submitted video discovery campaign.',
  destinationUrl: 'https://youtu.be/abcdefghijk?si=tracking-token', channelName: 'Creator Channel',
  targetCountries: ['PH', 'US', 'PH'], language: 'en', creatorRightsConfirmed: true,
  acceptsPromotionPolicy: true, ...overrides,
});
const verifiedUser = { id: actor.userId, role: UserRole.USER, status: UserStatus.ACTIVE, emailVerifiedAt: new Date() };

test('creator campaign drafts normalize YouTube links and deduplicate country targeting', async () => {
  let saved;
  const service = new PromotionsService({
    user: { findUnique: async () => verifiedUser },
    $transaction: async (callback) => callback({
      promotionCampaign: { create: async ({ data, select }) => {
        saved = data;
        return { id: 'campaign-1', ...data, status: PromotionCampaignStatus.DRAFT, submittedAt: null,
          reviewedByUserId: null, reviewedAt: null, reviewReason: null, createdAt: new Date(), updatedAt: new Date() };
      } },
      adminAuditLog: { create: async () => ({}) },
    }),
  });
  const result = await service.create(actor, dto());
  assert.equal(saved.destinationUrl, 'https://www.youtube.com/watch?v=abcdefghijk');
  assert.deepEqual(saved.targetCountries, ['PH', 'US']);
  assert.equal(result.status, PromotionCampaignStatus.DRAFT);
  assert.equal(result.policyAcceptedAt !== null, true);
});

test('creator campaign rejects non-YouTube destinations before persistence', async () => {
  let created = false;
  const service = new PromotionsService({
    user: { findUnique: async () => verifiedUser },
    $transaction: async (callback) => callback({
      promotionCampaign: { create: async () => { created = true; } },
      adminAuditLog: { create: async () => ({}) },
    }),
  });
  await assert.rejects(
    () => service.create(actor, dto({ destinationUrl: 'https://example.com/video' })),
    (error) => error instanceof BadRequestException,
  );
  assert.equal(created, false);
});

test('unverified creator cannot submit a promotion', async () => {
  const service = new PromotionsService({
    user: { findUnique: async () => ({ ...verifiedUser, emailVerifiedAt: null }) },
  });
  await assert.rejects(
    () => service.create(actor, dto()),
    (error) => error instanceof ForbiddenException,
  );
});

test('creator must explicitly accept content rights and platform policy', async () => {
  const service = new PromotionsService({
    user: { findUnique: async () => verifiedUser },
  });
  await assert.rejects(
    () => service.create(actor, dto({ acceptsPromotionPolicy: false })),
    (error) => error instanceof BadRequestException,
  );
});

test('only pending-review campaigns can be approved', async () => {
  const service = new PromotionsService({
    $transaction: async (callback) => callback({
      promotionCampaign: { findUnique: async () => ({
        id: 'campaign-1', creatorUserId: 'creator-2', status: PromotionCampaignStatus.DRAFT,
      }) },
    }),
  });
  await assert.rejects(
    () => service.review({ ...actor, userId: 'moderator-1' }, 'campaign-1', 'approve', { reason: 'Reviewed content and rights.' }),
    (error) => error instanceof (require('@nestjs/common').ConflictException),
  );
});
