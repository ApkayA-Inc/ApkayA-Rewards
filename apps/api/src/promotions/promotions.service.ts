import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, PromotionCampaignStatus, UserRole, UserStatus } from '@prisma/client';
import { AuthenticatedUser } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePromotionCampaignDto } from './dto/create-promotion-campaign.dto';
import { UpdatePromotionCampaignDto } from './dto/update-promotion-campaign.dto';
import { PromotionReviewDto } from './dto/promotion-review.dto';

const campaignSelect = {
  id: true, creatorUserId: true, title: true, description: true, destinationUrl: true,
  channelName: true, targetCountries: true, language: true, startsAt: true, endsAt: true,
  status: true, creatorRightsConfirmed: true, policyAcceptedAt: true, submittedAt: true,
  reviewedByUserId: true, reviewedAt: true, reviewReason: true, createdAt: true, updatedAt: true,
} satisfies Prisma.PromotionCampaignSelect;

const serialize = (item: Prisma.PromotionCampaignGetPayload<{ select: typeof campaignSelect }>) => ({
  ...item,
  startsAt: item.startsAt?.toISOString() ?? null,
  endsAt: item.endsAt?.toISOString() ?? null,
  policyAcceptedAt: item.policyAcceptedAt?.toISOString() ?? null,
  submittedAt: item.submittedAt?.toISOString() ?? null,
  reviewedAt: item.reviewedAt?.toISOString() ?? null,
  createdAt: item.createdAt.toISOString(),
  updatedAt: item.updatedAt.toISOString(),
});

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeYoutubeUrl(raw: string): string {
    let url: URL;
    try { url = new URL(raw.trim()); } catch { throw new BadRequestException('Enter a valid YouTube video or channel URL.'); }
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !['youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
      throw new BadRequestException('Only secure youtube.com or youtu.be destination URLs are accepted.');
    }
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new BadRequestException('The YouTube short-link must contain a valid video ID.');
      return 'https://www.youtube.com/watch?v=' + id;
    }
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.pathname === '/watch') {
      const id = url.searchParams.get('v');
      if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new BadRequestException('The YouTube watch URL must contain a valid video ID.');
      return 'https://www.youtube.com/watch?v=' + id;
    }
    if (['shorts', 'live', 'embed'].includes(parts[0]) && parts[1] && /^[A-Za-z0-9_-]{11}$/.test(parts[1])) {
      return 'https://www.youtube.com/watch?v=' + parts[1];
    }
    if ((parts[0] === 'channel' && parts[1]?.startsWith('UC')) ||
        (parts[0]?.startsWith('@') && parts[0].length > 1) ||
        (['c', 'user'].includes(parts[0]) && parts[1])) {
      return 'https://www.youtube.com/' + parts.join('/');
    }
    throw new BadRequestException('Use a supported YouTube video, Shorts, live, or channel URL.');
  }

  private async assertCreator(actor: AuthenticatedUser) {
    const user = await this.prisma.user.findUnique({
      where: { id: actor.userId },
      select: { id: true, role: true, status: true, emailVerifiedAt: true },
    });
    if (!user || user.status !== UserStatus.ACTIVE) throw new ForbiddenException('An active ApkayA account is required.');
    if (user.role !== UserRole.USER) throw new ForbiddenException('Creator campaign submission is available to standard user accounts.');
    if (!user.emailVerifiedAt) throw new ForbiddenException('Verify your email before submitting a creator promotion.');
  }

  async create(actor: AuthenticatedUser, dto: CreatePromotionCampaignDto) {
    await this.assertCreator(actor);
    if (dto.acceptsPromotionPolicy !== true || dto.creatorRightsConfirmed !== true) {
      throw new BadRequestException('Confirm content rights and accept the Creator Promotion Policy before saving a campaign.');
    }
    const startsAt = dto.startsAt ? new Date(dto.startsAt) : null;
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
    this.assertDateWindow(startsAt, endsAt);
    const created = await this.prisma.$transaction(async (tx) => {
      const item = await tx.promotionCampaign.create({
        data: {
          creatorUserId: actor.userId, title: dto.title.trim(), description: dto.description.trim(),
          destinationUrl: this.normalizeYoutubeUrl(dto.destinationUrl), channelName: dto.channelName.trim(),
          targetCountries: [...new Set(dto.targetCountries.map((country) => country.toUpperCase()))].sort(),
          language: dto.language?.trim() || null, startsAt, endsAt,
          creatorRightsConfirmed: true, policyAcceptedAt: new Date(),
        },
        select: campaignSelect,
      });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'CREATOR_PROMOTION_DRAFT_CREATED',
          entityType: 'PROMOTION_CAMPAIGN', entityId: item.id, reason: 'Creator created a campaign draft.',
          after: { status: item.status, destinationHost: 'youtube.com' } as Prisma.InputJsonValue,
        },
      });
      return item;
    });
    return serialize(created);
  }

  async listMine(actor: AuthenticatedUser) {
    const items = await this.prisma.promotionCampaign.findMany({
      where: { creatorUserId: actor.userId }, orderBy: { createdAt: 'desc' }, take: 50, select: campaignSelect,
    });
    return { items: items.map(serialize), nextCursor: null };
  }

  async getMine(actor: AuthenticatedUser, id: string) {
    const item = await this.prisma.promotionCampaign.findFirst({ where: { id, creatorUserId: actor.userId }, select: campaignSelect });
    if (!item) throw new NotFoundException('Promotion campaign not found.');
    return serialize(item);
  }

  async updateMine(actor: AuthenticatedUser, id: string, dto: UpdatePromotionCampaignDto) {
    await this.assertCreator(actor);
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.promotionCampaign.findFirst({ where: { id, creatorUserId: actor.userId } });
      if (!before) throw new NotFoundException('Promotion campaign not found.');
      if (![PromotionCampaignStatus.DRAFT, PromotionCampaignStatus.REJECTED].includes(before.status)) {
        throw new ConflictException('Only draft or rejected campaigns can be edited. Submit a new campaign after review if needed.');
      }
      if (dto.acceptsPromotionPolicy === false || dto.creatorRightsConfirmed === false) {
        throw new BadRequestException('Content rights confirmation and Creator Promotion Policy acceptance cannot be withdrawn on an active draft.');
      }
      const startsAt = dto.startsAt !== undefined ? (dto.startsAt ? new Date(dto.startsAt) : null) : before.startsAt;
      const endsAt = dto.endsAt !== undefined ? (dto.endsAt ? new Date(dto.endsAt) : null) : before.endsAt;
      this.assertDateWindow(startsAt, endsAt);
      const updated = await tx.promotionCampaign.update({
        where: { id }, data: {
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
          ...(dto.destinationUrl !== undefined ? { destinationUrl: this.normalizeYoutubeUrl(dto.destinationUrl) } : {}),
          ...(dto.channelName !== undefined ? { channelName: dto.channelName.trim() } : {}),
          ...(dto.targetCountries !== undefined ? { targetCountries: [...new Set(dto.targetCountries.map((country) => country.toUpperCase()))].sort() } : {}),
          ...(dto.language !== undefined ? { language: dto.language.trim() || null } : {}),
          startsAt, endsAt, creatorRightsConfirmed: true, policyAcceptedAt: new Date(),
          status: PromotionCampaignStatus.DRAFT, submittedAt: null, reviewedByUserId: null, reviewedAt: null, reviewReason: null,
        }, select: campaignSelect,
      });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'CREATOR_PROMOTION_DRAFT_UPDATED',
          entityType: 'PROMOTION_CAMPAIGN', entityId: id, reason: 'Creator updated a draft after policy re-acceptance.',
          before: { status: before.status } as Prisma.InputJsonValue,
          after: { status: updated.status } as Prisma.InputJsonValue,
        },
      });
      return serialize(updated);
    });
  }

  async submit(actor: AuthenticatedUser, id: string) {
    await this.assertCreator(actor);
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.promotionCampaign.findFirst({ where: { id, creatorUserId: actor.userId } });
      if (!before) throw new NotFoundException('Promotion campaign not found.');
      if (![PromotionCampaignStatus.DRAFT, PromotionCampaignStatus.REJECTED].includes(before.status)) {
        throw new ConflictException('Only a draft or rejected campaign can be submitted for review.');
      }
      if (!before.creatorRightsConfirmed || !before.policyAcceptedAt) {
        throw new BadRequestException('Content-rights confirmation and policy acceptance are required.');
      }
      const now = new Date();
      if (before.endsAt && before.endsAt <= now) throw new BadRequestException('The campaign end date must be in the future.');
      const changed = await tx.promotionCampaign.updateMany({
        where: { id, creatorUserId: actor.userId, status: before.status },
        data: { status: PromotionCampaignStatus.PENDING_REVIEW, submittedAt: now, reviewedByUserId: null, reviewedAt: null, reviewReason: null },
      });
      if (changed.count !== 1) throw new ConflictException('The campaign changed while it was being submitted. Reload and retry.');
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'CREATOR_PROMOTION_SUBMITTED',
          entityType: 'PROMOTION_CAMPAIGN', entityId: id, reason: 'Creator submitted campaign for manual policy review.',
          before: { status: before.status } as Prisma.InputJsonValue,
          after: { status: PromotionCampaignStatus.PENDING_REVIEW } as Prisma.InputJsonValue,
        },
      });
      const result = await tx.promotionCampaign.findUniqueOrThrow({ where: { id }, select: campaignSelect });
      return serialize(result);
    });
  }

  async listForReview(limit: number, cursor?: string) {
    const take = Math.min(Math.max(limit, 1), 50);
    const items = await this.prisma.promotionCampaign.findMany({
      where: { status: PromotionCampaignStatus.PENDING_REVIEW },
      orderBy: [{ submittedAt: 'asc' }, { id: 'asc' }], take: take + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      select: { ...campaignSelect, creator: { select: { id: true, displayName: true, email: true, emailVerifiedAt: true } } },
    });
    const hasMore = items.length > take;
    const page = hasMore ? items.slice(0, take) : items;
    return { items: page.map((item) => ({ ...serialize(item), creator: item.creator })), nextCursor: hasMore ? page[page.length - 1].id : null };
  }

  async review(actor: AuthenticatedUser, id: string, decision: 'approve' | 'reject' | 'pause', dto: PromotionReviewDto) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.promotionCampaign.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Promotion campaign not found.');
      if (decision === 'approve' || decision === 'reject') {
        if (before.status !== PromotionCampaignStatus.PENDING_REVIEW) throw new ConflictException('Only a campaign pending manual review can be approved or rejected.');
        if (before.creatorUserId === actor.userId) throw new ForbiddenException('A creator cannot review their own campaign.');
      } else if (before.status !== PromotionCampaignStatus.APPROVED) {
        throw new ConflictException('Only an approved campaign can be paused.');
      }
      const status = decision === 'approve' ? PromotionCampaignStatus.APPROVED
        : decision === 'reject' ? PromotionCampaignStatus.REJECTED : PromotionCampaignStatus.PAUSED;
      const changed = await tx.promotionCampaign.updateMany({
        where: { id, status: before.status },
        data: { status, reviewedByUserId: actor.userId, reviewedAt: new Date(), reviewReason: dto.reason.trim() },
      });
      if (changed.count !== 1) throw new ConflictException('The campaign changed during review. Reload and retry.');
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'CREATOR_PROMOTION_' + status,
          entityType: 'PROMOTION_CAMPAIGN', entityId: id, reason: dto.reason.trim(),
          before: { status: before.status } as Prisma.InputJsonValue,
          after: { status } as Prisma.InputJsonValue,
        },
      });
      return { id, status, reviewedAt: new Date().toISOString(), reviewReason: dto.reason.trim() };
    });
  }

  private assertDateWindow(startsAt: Date | null, endsAt: Date | null) {
    if (startsAt && Number.isNaN(startsAt.getTime())) throw new BadRequestException('Campaign start date is invalid.');
    if (endsAt && Number.isNaN(endsAt.getTime())) throw new BadRequestException('Campaign end date is invalid.');
    if (startsAt && endsAt && endsAt <= startsAt) throw new BadRequestException('Campaign end date must be after its start date.');
  }
}
