import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  RewardFraudCaseCategory,
  RewardFraudCaseSeverity,
  RewardFraudCaseStatus,
  RewardLedgerType,
  RewardReversalRequestStatus,
  UserRole,
  UserStatus,
  Prisma,
} from '@prisma/client';
import { AuthenticatedUser } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRewardFraudCaseDto } from './dto/create-reward-fraud-case.dto';
import { UpdateRewardFraudCaseDto } from './dto/update-reward-fraud-case.dto';
import { CreateRewardReversalRequestDto } from './dto/create-reward-reversal-request.dto';
import { RewardReversalDecisionDto } from './dto/reward-reversal-decision.dto';

const caseSnapshot = (row: {
  id: string; userId: string; status: RewardFraudCaseStatus;
  severity: RewardFraudCaseSeverity; category: RewardFraudCaseCategory;
  summary: string; assignedToUserId: string | null; createdByUserId: string;
  resolvedByUserId: string | null; resolutionNotes: string | null;
  createdAt: Date; updatedAt: Date; resolvedAt: Date | null;
}) => ({
  id: row.id, userId: row.userId, status: row.status, severity: row.severity,
  category: row.category, summary: row.summary, assignedToUserId: row.assignedToUserId,
  createdByUserId: row.createdByUserId, resolvedByUserId: row.resolvedByUserId,
  resolutionNotes: row.resolutionNotes, createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(), resolvedAt: row.resolvedAt?.toISOString() ?? null,
});

@Injectable()
export class AdminRewardRiskService {
  constructor(private readonly prisma: PrismaService) {}

  async listCases(limit = 25, cursor?: string, status?: RewardFraudCaseStatus) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    if (status && !Object.values(RewardFraudCaseStatus).includes(status)) {
      throw new BadRequestException('Invalid reward fraud case status filter.');
    }
    const rows = await this.prisma.rewardFraudCase.findMany({
      where: status ? { status } : {},
      take: safeLimit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        user: { select: { id: true, email: true, displayName: true } },
        assignedTo: { select: { id: true, email: true, displayName: true } },
        _count: { select: { ledgerEntries: true, reversalRequests: true } },
      },
    });
    const hasMore = rows.length > safeLimit;
    const items = rows.slice(0, safeLimit).map(({ _count, ...row }) => ({
      ...caseSnapshot(row),
      user: row.user,
      assignedTo: row.assignedTo,
      linkedLedgerEntryCount: _count.ledgerEntries,
      reversalRequestCount: _count.reversalRequests,
    }));
    return { items, nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null };
  }

  async getCase(caseId: string) {
    const row = await this.prisma.rewardFraudCase.findUnique({
      where: { id: caseId },
      include: {
        user: { select: { id: true, email: true, displayName: true } },
        createdBy: { select: { id: true, email: true, displayName: true } },
        assignedTo: { select: { id: true, email: true, displayName: true } },
        resolvedBy: { select: { id: true, email: true, displayName: true } },
        ledgerEntries: { include: { ledgerEntry: true } },
        reversalRequests: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!row) throw new NotFoundException('Reward fraud case not found.');
    return {
      ...caseSnapshot(row),
      evidence: row.evidence,
      user: row.user,
      createdBy: row.createdBy,
      assignedTo: row.assignedTo,
      resolvedBy: row.resolvedBy,
      ledgerEntries: row.ledgerEntries.map(({ ledgerEntry }) => ({
        id: ledgerEntry.id, type: ledgerEntry.type, amount: ledgerEntry.amount.toString(),
        balanceAfter: ledgerEntry.balanceAfter.toString(), description: ledgerEntry.description,
        createdAt: ledgerEntry.createdAt, expiresAt: ledgerEntry.expiresAt,
      })),
      reversalRequests: row.reversalRequests.map((request) => ({
        id: request.id, sourceEntryId: request.sourceEntryId, amount: request.amount.toString(),
        status: request.status, reason: request.reason, decisionReason: request.decisionReason,
        requestedByUserId: request.requestedByUserId, reviewedByUserId: request.reviewedByUserId,
        createdAt: request.createdAt, reviewedAt: request.reviewedAt,
      })),
    };
  }

  async createCase(actor: AuthenticatedUser, dto: CreateRewardFraudCaseDto) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: dto.userId }, select: { id: true } });
      if (!user) throw new NotFoundException('The subject user account was not found.');
      const entryIds = [...new Set(dto.ledgerEntryIds ?? [])];
      if (entryIds.length) {
        const entries = await tx.rewardLedgerEntry.findMany({
          where: { id: { in: entryIds }, userId: dto.userId },
          select: { id: true },
        });
        if (entries.length !== entryIds.length) {
          throw new BadRequestException('Every linked ledger entry must exist and belong to the case subject.');
        }
      }
      const created = await tx.rewardFraudCase.create({
        data: {
          userId: dto.userId,
          severity: dto.severity,
          category: dto.category,
          summary: dto.summary.trim(),
          evidence: dto.evidence as Prisma.InputJsonValue | undefined,
          createdByUserId: actor.userId,
        },
      });
      if (entryIds.length) {
        await tx.rewardFraudCaseEntry.createMany({
          data: entryIds.map((ledgerEntryId) => ({ caseId: created.id, ledgerEntryId })),
        });
      }
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'REWARD_FRAUD_CASE_CREATED',
          entityType: 'REWARD_FRAUD_CASE', entityId: created.id, reason: dto.reason.trim(),
          after: caseSnapshot(created) as Prisma.InputJsonValue,
        },
      });
      return caseSnapshot(created);
    });
  }

  async updateCase(actor: AuthenticatedUser, caseId: string, dto: UpdateRewardFraudCaseDto) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.rewardFraudCase.findUnique({ where: { id: caseId } });
      if (!before) throw new NotFoundException('Reward fraud case not found.');
      if (before.status === RewardFraudCaseStatus.RESOLVED || before.status === RewardFraudCaseStatus.DISMISSED) {
        throw new BadRequestException('A closed fraud case cannot be modified.');
      }
      if (dto.status && dto.status !== before.status) {
        const allowed =
          (before.status === RewardFraudCaseStatus.OPEN && dto.status === RewardFraudCaseStatus.IN_REVIEW) ||
          (before.status === RewardFraudCaseStatus.IN_REVIEW &&
            (dto.status === RewardFraudCaseStatus.RESOLVED || dto.status === RewardFraudCaseStatus.DISMISSED));
        if (!allowed) throw new BadRequestException('Invalid fraud-case status transition.');
        if ((dto.status === RewardFraudCaseStatus.RESOLVED || dto.status === RewardFraudCaseStatus.DISMISSED) &&
            !dto.resolutionNotes?.trim()) {
          throw new BadRequestException('Resolution notes are required to close a fraud case.');
        }
      }
      if (dto.assignedToUserId) {
        const assignee = await tx.user.findUnique({ where: { id: dto.assignedToUserId } });
        if (!assignee || assignee.status !== UserStatus.ACTIVE ||
            (assignee.role !== UserRole.ADMIN && assignee.role !== UserRole.SUPER_ADMIN)) {
          throw new BadRequestException('Cases can only be assigned to an active ADMIN or SUPER_ADMIN account.');
        }
      }
      const isClosing = dto.status === RewardFraudCaseStatus.RESOLVED || dto.status === RewardFraudCaseStatus.DISMISSED;
      const changed = await tx.rewardFraudCase.updateMany({
        where: { id: caseId, updatedAt: before.updatedAt, status: before.status },
        data: {
          ...(dto.status ? { status: dto.status } : {}),
          ...(dto.severity ? { severity: dto.severity } : {}),
          ...(dto.assignedToUserId !== undefined ? { assignedToUserId: dto.assignedToUserId } : {}),
          ...(dto.resolutionNotes !== undefined ? { resolutionNotes: dto.resolutionNotes.trim() } : {}),
          ...(isClosing ? { resolvedByUserId: actor.userId, resolvedAt: new Date() } : {}),
        },
      });
      if (changed.count !== 1) throw new ConflictException('The case changed while this update was being processed.');
      const after = await tx.rewardFraudCase.findUniqueOrThrow({ where: { id: caseId } });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'REWARD_FRAUD_CASE_UPDATED',
          entityType: 'REWARD_FRAUD_CASE', entityId: caseId, reason: dto.reason.trim(),
          before: caseSnapshot(before) as Prisma.InputJsonValue,
          after: caseSnapshot(after) as Prisma.InputJsonValue,
        },
      });
      return caseSnapshot(after);
    });
  }

  async createReversalRequest(actor: AuthenticatedUser, dto: CreateRewardReversalRequestDto) {
    const amount = BigInt(dto.amount);
    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.$queryRaw<Array<{ id: string }>>`
          SELECT "id" FROM "RewardLedgerEntry" WHERE "id" = ${dto.sourceEntryId} FOR UPDATE
        `;
        const source = await tx.rewardLedgerEntry.findUnique({ where: { id: dto.sourceEntryId } });
        if (!source) throw new NotFoundException('Source reward ledger entry not found.');
        if (source.amount <= 0n || (source.type !== RewardLedgerType.MISSION_CLAIM && source.type !== RewardLedgerType.ADMIN_ADJUSTMENT)) {
          throw new BadRequestException('Only positive reward credits can be reversed.');
        }
        if (dto.caseId) {
          const fraudCase = await tx.rewardFraudCase.findUnique({ where: { id: dto.caseId } });
          if (!fraudCase || fraudCase.userId !== source.userId) {
            throw new BadRequestException('The fraud case must exist and belong to the source reward owner.');
          }
        }
        const [reversed, pending] = await Promise.all([
          tx.rewardLedgerEntry.aggregate({ where: { reversesEntryId: source.id }, _sum: { amount: true } }),
          tx.rewardReversalRequest.aggregate({
            where: { sourceEntryId: source.id, status: RewardReversalRequestStatus.PENDING_APPROVAL },
            _sum: { amount: true },
          }),
        ]);
        const alreadyReversed = -(reversed._sum.amount ?? 0n);
        const pendingAmount = pending._sum.amount ?? 0n;
        if (amount > source.amount - alreadyReversed - pendingAmount) {
          throw new BadRequestException('The requested reversal exceeds the source credit remaining after prior and pending reversals.');
        }
        const request = await tx.rewardReversalRequest.create({
          data: {
            sourceEntryId: source.id, caseId: dto.caseId, amount, reason: dto.reason.trim(),
            requestedByUserId: actor.userId, idempotencyKey: dto.idempotencyKey,
          },
        });
        await tx.adminAuditLog.create({
          data: {
            actorUserId: actor.userId, action: 'REWARD_REVERSAL_REQUESTED',
            entityType: 'REWARD_REVERSAL_REQUEST', entityId: request.id, reason: dto.reason.trim(),
            after: {
              sourceEntryId: source.id, amount: amount.toString(), status: request.status,
              requestedByUserId: actor.userId, caseId: dto.caseId ?? null,
            } as Prisma.InputJsonValue,
          },
        });
        return { id: request.id, sourceEntryId: source.id, amount: amount.toString(), status: request.status };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This reversal idempotency key has already been used.');
      }
      throw error;
    }
  }

  async listReversalRequests(limit = 25, cursor?: string, status?: RewardReversalRequestStatus) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    if (status && !Object.values(RewardReversalRequestStatus).includes(status)) {
      throw new BadRequestException('Invalid reward reversal status filter.');
    }
    const rows = await this.prisma.rewardReversalRequest.findMany({
      where: status ? { status } : {},
      take: safeLimit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        sourceEntry: { select: { id: true, userId: true, amount: true, type: true, description: true } },
        requestedBy: { select: { id: true, email: true, displayName: true } },
        reviewedBy: { select: { id: true, email: true, displayName: true } },
      },
    });
    const hasMore = rows.length > safeLimit;
    return {
      items: rows.slice(0, safeLimit).map((row) => ({
        id: row.id, sourceEntry: { ...row.sourceEntry, amount: row.sourceEntry.amount.toString() },
        amount: row.amount.toString(), status: row.status, reason: row.reason,
        decisionReason: row.decisionReason, requestedBy: row.requestedBy, reviewedBy: row.reviewedBy,
        caseId: row.caseId, createdAt: row.createdAt, reviewedAt: row.reviewedAt,
      })),
      nextCursor: hasMore ? rows[safeLimit - 1]?.id ?? null : null,
    };
  }

  async approveReversal(actor: AuthenticatedUser, requestId: string, dto: RewardReversalDecisionDto) {
    this.assertSuperAdmin(actor);
    return this.prisma.$transaction(async (tx) => {
      const initial = await tx.rewardReversalRequest.findUnique({ where: { id: requestId } });
      if (!initial) throw new NotFoundException('Reward reversal request not found.');
      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "RewardLedgerEntry" WHERE "id" = ${initial.sourceEntryId} FOR UPDATE
      `;
      const request = await tx.rewardReversalRequest.findUnique({ where: { id: requestId } });
      if (!request) throw new NotFoundException('Reward reversal request not found.');
      if (request.status !== RewardReversalRequestStatus.PENDING_APPROVAL) {
        throw new BadRequestException('Only pending reversal requests can be approved.');
      }
      if (request.requestedByUserId === actor.userId) {
        throw new ForbiddenException('The reversal requester cannot approve their own request.');
      }
      const source = await tx.rewardLedgerEntry.findUnique({ where: { id: request.sourceEntryId } });
      if (!source || source.amount <= 0n) throw new BadRequestException('The source reward credit is no longer eligible for reversal.');
      const [reversed, pending] = await Promise.all([
        tx.rewardLedgerEntry.aggregate({ where: { reversesEntryId: source.id }, _sum: { amount: true } }),
        tx.rewardReversalRequest.aggregate({
          where: { sourceEntryId: source.id, status: RewardReversalRequestStatus.PENDING_APPROVAL },
          _sum: { amount: true },
        }),
      ]);
      const alreadyReversed = -(reversed._sum.amount ?? 0n);
      const pendingAmount = pending._sum.amount ?? 0n;
      if (alreadyReversed + pendingAmount > source.amount) {
        throw new ConflictException('Source credit reversal reservations are inconsistent.');
      }
      const reservedDecision = await tx.rewardReversalRequest.updateMany({
        where: {
          id: request.id,
          status: RewardReversalRequestStatus.PENDING_APPROVAL,
          updatedAt: request.updatedAt,
        },
        data: {
          status: RewardReversalRequestStatus.APPLIED,
          reviewedByUserId: actor.userId,
          reviewedAt: new Date(),
          decisionReason: dto.reason.trim(),
        },
      });
      if (reservedDecision.count !== 1) {
        throw new ConflictException('The reversal request changed while approval was being processed.');
      }
      const account = await tx.rewardAccount.findUnique({ where: { userId: source.userId } });
      if (!account || account.pointsBalance < request.amount) {
        throw new BadRequestException('The user has insufficient available points for this reversal. Open or retain a fraud case for manual review.');
      }
      const debited = await tx.rewardAccount.updateMany({
        where: { id: account.id, pointsBalance: { gte: request.amount } },
        data: { pointsBalance: { decrement: request.amount } },
      });
      if (debited.count !== 1) throw new ConflictException('The reward balance changed while the reversal was being processed.');
      const afterAccount = await tx.rewardAccount.findUniqueOrThrow({ where: { id: account.id } });
      const ledger = await tx.rewardLedgerEntry.create({
        data: {
          userId: source.userId, accountId: account.id, missionId: source.missionId,
          type: RewardLedgerType.REVERSAL, amount: -request.amount,
          balanceAfter: afterAccount.pointsBalance, idempotencyKey: 'reward-reversal:' + request.id,
          description: 'Approved reversal: ' + request.reason,
          metadata: { sourceEntryId: source.id, reversalRequestId: request.id, caseId: request.caseId },
          reversesEntryId: source.id,
        },
      });
      const updated = await tx.rewardReversalRequest.update({
        where: { id: request.id },
        data: { appliedLedgerEntryId: ledger.id },
      });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'REWARD_REVERSAL_APPLIED',
          entityType: 'REWARD_REVERSAL_REQUEST', entityId: request.id, reason: dto.reason.trim(),
          before: { status: request.status, amount: request.amount.toString() } as Prisma.InputJsonValue,
          after: { status: updated.status, amount: request.amount.toString(), ledgerEntryId: ledger.id } as Prisma.InputJsonValue,
        },
      });
      return { id: updated.id, status: updated.status, ledgerEntryId: ledger.id, amount: ledger.amount.toString(), pointsBalance: afterAccount.pointsBalance.toString() };
    });
  }

  async rejectReversal(actor: AuthenticatedUser, requestId: string, dto: RewardReversalDecisionDto) {
    this.assertSuperAdmin(actor);
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.rewardReversalRequest.findUnique({ where: { id: requestId } });
      if (!request) throw new NotFoundException('Reward reversal request not found.');
      if (request.status !== RewardReversalRequestStatus.PENDING_APPROVAL) {
        throw new BadRequestException('Only pending reversal requests can be rejected.');
      }
      if (request.requestedByUserId === actor.userId) {
        throw new ForbiddenException('The reversal requester cannot reject their own request.');
      }
      const changed = await tx.rewardReversalRequest.updateMany({
        where: { id: request.id, status: RewardReversalRequestStatus.PENDING_APPROVAL, updatedAt: request.updatedAt },
        data: {
          status: RewardReversalRequestStatus.REJECTED, reviewedByUserId: actor.userId,
          reviewedAt: new Date(), decisionReason: dto.reason.trim(),
        },
      });
      if (changed.count !== 1) throw new ConflictException('The reversal request changed while it was being reviewed.');
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId, action: 'REWARD_REVERSAL_REJECTED',
          entityType: 'REWARD_REVERSAL_REQUEST', entityId: request.id, reason: dto.reason.trim(),
          before: { status: request.status } as Prisma.InputJsonValue,
          after: { status: RewardReversalRequestStatus.REJECTED } as Prisma.InputJsonValue,
        },
      });
      return { id: request.id, status: RewardReversalRequestStatus.REJECTED };
    });
  }

  async processExpiredRewards(actor: AuthenticatedUser, reason: string, limit = 100, cursor?: string) {
    this.assertSuperAdmin(actor);
    const now = new Date();
    const safeLimit = Math.min(Math.max(limit, 1), 250);
    if (cursor) {
      const cursorExists = await this.prisma.rewardLedgerEntry.findUnique({
        where: { id: cursor }, select: { id: true },
      });
      if (!cursorExists) throw new BadRequestException('The reward-expiry cursor is invalid or expired.');
    }
    const candidates = await this.prisma.rewardLedgerEntry.findMany({
      where: {
        amount: { gt: 0n },
        type: { in: [RewardLedgerType.MISSION_CLAIM, RewardLedgerType.ADMIN_ADJUSTMENT] },
        expiresAt: { lte: now },
      },
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ expiresAt: 'asc' }, { id: 'asc' }],
      take: safeLimit + 1,
      select: { id: true },
    });
    const hasMore = candidates.length > safeLimit;
    const page = candidates.slice(0, safeLimit);
    const results: Array<{ sourceEntryId: string; status: 'EXPIRED' | 'REVIEW_REQUIRED' | 'SKIPPED'; ledgerEntryId?: string }> = [];
    for (const candidate of page) {
      const result = await this.prisma.$transaction(async (tx) => {
        await tx.$queryRaw<Array<{ id: string }>>`
          SELECT "id" FROM "RewardLedgerEntry" WHERE "id" = ${candidate.id} FOR UPDATE
        `;
        const source = await tx.rewardLedgerEntry.findUnique({ where: { id: candidate.id } });
        if (!source || source.amount <= 0n || !source.expiresAt || source.expiresAt > now) {
          return { sourceEntryId: candidate.id, status: 'SKIPPED' as const };
        }
        const prior = await tx.rewardLedgerEntry.findUnique({
          where: { idempotencyKey: 'reward-expiry:' + source.id },
          select: { id: true },
        });
        if (prior) return { sourceEntryId: source.id, status: 'SKIPPED' as const };
        const pending = await tx.rewardReversalRequest.aggregate({
          where: { sourceEntryId: source.id, status: RewardReversalRequestStatus.PENDING_APPROVAL },
          _sum: { amount: true },
        });
        if ((pending._sum.amount ?? 0n) > 0n) {
          return { sourceEntryId: source.id, status: 'SKIPPED' as const };
        }
        const reversed = await tx.rewardLedgerEntry.aggregate({
          where: { reversesEntryId: source.id }, _sum: { amount: true },
        });
        const remaining = source.amount + (reversed._sum.amount ?? 0n);
        if (remaining <= 0n) return { sourceEntryId: source.id, status: 'SKIPPED' as const };
        const account = await tx.rewardAccount.findUnique({ where: { id: source.accountId } });
        if (!account || account.pointsBalance < remaining) {
          const dedupeKey = 'expiry-shortfall:' + source.id;
          const existingCase = await tx.rewardFraudCase.findUnique({ where: { dedupeKey } });
          if (!existingCase) {
            const fraudCase = await tx.rewardFraudCase.create({
              data: {
                userId: source.userId, severity: RewardFraudCaseSeverity.HIGH,
                category: RewardFraudCaseCategory.EXPIRY_BALANCE_SHORTFALL,
                summary: 'Expired reward points could not be fully reversed because the available points balance is lower than the expired amount.',
                evidence: {
                  sourceEntryId: source.id, expiredAmount: remaining.toString(),
                  availableBalance: (account?.pointsBalance ?? 0n).toString(),
                },
                dedupeKey, createdByUserId: actor.userId,
              },
            });
            await tx.rewardFraudCaseEntry.create({
              data: { caseId: fraudCase.id, ledgerEntryId: source.id },
            });
            await tx.adminAuditLog.create({
              data: {
                actorUserId: actor.userId, action: 'REWARD_EXPIRY_REVIEW_OPENED',
                entityType: 'REWARD_FRAUD_CASE', entityId: fraudCase.id,
                reason: reason.trim(),
                after: caseSnapshot(fraudCase) as Prisma.InputJsonValue,
              },
            });
          }
          return { sourceEntryId: source.id, status: 'REVIEW_REQUIRED' as const };
        }
        const debited = await tx.rewardAccount.updateMany({
          where: { id: account.id, pointsBalance: { gte: remaining } },
          data: { pointsBalance: { decrement: remaining } },
        });
        if (debited.count !== 1) throw new ConflictException('The reward balance changed while expiry was being processed.');
        const afterAccount = await tx.rewardAccount.findUniqueOrThrow({ where: { id: account.id } });
        const ledger = await tx.rewardLedgerEntry.create({
          data: {
            userId: source.userId, accountId: source.accountId, missionId: source.missionId,
            type: RewardLedgerType.REVERSAL, amount: -remaining, balanceAfter: afterAccount.pointsBalance,
            idempotencyKey: 'reward-expiry:' + source.id,
            description: 'Expired reward points: ' + source.description,
            metadata: { reason: 'POINT_EXPIRY', sourceEntryId: source.id, expiresAt: source.expiresAt.toISOString() },
            reversesEntryId: source.id,
          },
        });
        await tx.adminAuditLog.create({
          data: {
            actorUserId: actor.userId, action: 'REWARD_POINTS_EXPIRED',
            entityType: 'REWARD_LEDGER_ENTRY', entityId: ledger.id,
            reason: reason.trim(),
            before: { sourceEntryId: source.id, amount: remaining.toString() } as Prisma.InputJsonValue,
            after: { ledgerEntryId: ledger.id, amount: ledger.amount.toString(), balanceAfter: ledger.balanceAfter.toString() } as Prisma.InputJsonValue,
          },
        });
        return { sourceEntryId: source.id, status: 'EXPIRED' as const, ledgerEntryId: ledger.id };
      });
      results.push(result);
    }
    return {
      processed: results.filter((row) => row.status === 'EXPIRED').length,
      reviewRequired: results.filter((row) => row.status === 'REVIEW_REQUIRED').length,
      skipped: results.filter((row) => row.status === 'SKIPPED').length,
      nextCursor: hasMore ? page[page.length - 1]?.id ?? null : null,
      results,
    };
  }

  private assertSuperAdmin(actor: AuthenticatedUser) {
    if (actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a super administrator can approve reversals or process reward expiry.');
    }
  }
}
