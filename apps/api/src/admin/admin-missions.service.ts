import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Mission, MissionApprovalStatus, MissionStatus, Prisma, UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { AdminMissionDecisionDto } from './dto/admin-mission-decision.dto';

const snapshot = (mission: Mission) => ({
  id: mission.id,
  slug: mission.slug,
  title: mission.title,
  description: mission.description,
  status: mission.status,
  approvalStatus: mission.approvalStatus,
  cadence: mission.cadence,
  trigger: mission.trigger,
  targetCount: mission.targetCount,
  rewardAmount: mission.rewardAmount.toString(),
  budgetPoints: mission.budgetPoints?.toString() ?? null,
  issuedPoints: mission.issuedPoints.toString(),
  reservedPoints: mission.reservedPoints.toString(),
  remainingPoints: mission.budgetPoints === null ? null : (mission.budgetPoints - mission.issuedPoints - mission.reservedPoints).toString(),
  createdByUserId: mission.createdByUserId,
  approvedByUserId: mission.approvedByUserId,
  approvedAt: mission.approvedAt?.toISOString() ?? null,
  startsAt: mission.startsAt?.toISOString() ?? null,
  endsAt: mission.endsAt?.toISOString() ?? null,
  rewardExpiresAt: mission.rewardExpiresAt?.toISOString() ?? null,
});

@Injectable()
export class AdminMissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const missions = await this.prisma.mission.findMany({ orderBy: { createdAt: 'desc' } });
    return missions.map(snapshot);
  }

  async create(actor: AuthenticatedUser, dto: CreateMissionDto) {
    const startsAt = dto.startsAt ? new Date(dto.startsAt) : null;
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
    const rewardExpiresAt = dto.rewardExpiresAt ? new Date(dto.rewardExpiresAt) : null;
    if (rewardExpiresAt && rewardExpiresAt <= new Date()) {
      throw new BadRequestException('Reward expiry must be in the future when creating a campaign.');
    }
    this.assertDateWindow(startsAt, endsAt);
    this.assertSupportedMission(dto.trigger, dto.cadence, dto.targetCount);
    const budgetPoints = BigInt(dto.budgetPoints);
    const rewardAmount = BigInt(dto.rewardAmount);
    if (budgetPoints < rewardAmount) {
      throw new BadRequestException('Campaign budget must cover at least one complete reward.');
    }

    try {
      const mission = await this.prisma.$transaction(async (tx) => {
        const created = await tx.mission.create({
          data: {
            slug: dto.slug,
            title: dto.title,
            description: dto.description,
            status: MissionStatus.PAUSED,
            approvalStatus: MissionApprovalStatus.PENDING_APPROVAL,
            cadence: dto.cadence,
            trigger: dto.trigger,
            targetCount: dto.targetCount,
            rewardAmount,
            budgetPoints,
            issuedPoints: 0n,
            startsAt,
            endsAt,
            rewardExpiresAt,
            createdByUserId: actor.userId,
          },
        });
        await tx.adminAuditLog.create({
          data: {
            actorUserId: actor.userId,
            action: 'REWARD_CAMPAIGN_CREATED',
            entityType: 'MISSION',
            entityId: created.id,
            reason: dto.reason.trim(),
            after: snapshot(created) as Prisma.InputJsonValue,
          },
        });
        return created;
      });
      return snapshot(mission);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A campaign with this slug already exists.');
      }
      throw error;
    }
  }

  async update(actor: AuthenticatedUser, missionId: string, dto: UpdateMissionDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const before = await tx.mission.findUnique({ where: { id: missionId } });
        if (!before) throw new NotFoundException('Campaign not found.');

        if (dto.cadence !== undefined || dto.trigger !== undefined || dto.targetCount !== undefined) {
          const existingProgress = await tx.missionProgress.count({ where: { missionId } });
          if (existingProgress > 0) {
            throw new BadRequestException('Cadence, trigger and target cannot change after a campaign has recorded user progress.');
          }
        }

        const nextTrigger = dto.trigger ?? before.trigger;
        const nextCadence = dto.cadence ?? before.cadence;
        const nextTargetCount = dto.targetCount ?? before.targetCount;
        this.assertSupportedMission(nextTrigger, nextCadence, nextTargetCount);

        const startsAt = dto.startsAt !== undefined ? (dto.startsAt ? new Date(dto.startsAt) : null) : before.startsAt;
        const endsAt = dto.endsAt !== undefined ? (dto.endsAt ? new Date(dto.endsAt) : null) : before.endsAt;
        const rewardExpiresAt = dto.rewardExpiresAt !== undefined
          ? (dto.rewardExpiresAt ? new Date(dto.rewardExpiresAt) : null)
          : before.rewardExpiresAt;
        this.assertDateWindow(startsAt, endsAt);

        const nextReward = dto.rewardAmount !== undefined ? BigInt(dto.rewardAmount) : before.rewardAmount;
        const nextBudget = dto.budgetPoints !== undefined ? BigInt(dto.budgetPoints) : before.budgetPoints;
        if (nextBudget !== null && nextBudget < before.issuedPoints + before.reservedPoints) {
          throw new BadRequestException('Campaign budget cannot be reduced below points already issued.');
        }
        if (nextBudget !== null && nextBudget - before.issuedPoints - before.reservedPoints < nextReward) {
          throw new BadRequestException('Campaign budget must cover at least one complete reward.');
        }

        const dateChanged = (next: Date | null, previous: Date | null) =>
          next?.getTime() !== previous?.getTime();
        const configurationChanged =
          (dto.title !== undefined && dto.title !== before.title) ||
          (dto.description !== undefined && dto.description !== before.description) ||
          (dto.cadence !== undefined && dto.cadence !== before.cadence) ||
          (dto.trigger !== undefined && dto.trigger !== before.trigger) ||
          (dto.targetCount !== undefined && dto.targetCount !== before.targetCount) ||
          (dto.rewardAmount !== undefined && nextReward !== before.rewardAmount) ||
          (dto.budgetPoints !== undefined && nextBudget !== before.budgetPoints) ||
          (dto.startsAt !== undefined && dateChanged(startsAt, before.startsAt)) ||
          (dto.endsAt !== undefined && dateChanged(endsAt, before.endsAt)) ||
          (dto.rewardExpiresAt !== undefined && dateChanged(rewardExpiresAt, before.rewardExpiresAt));

        if (dto.status === MissionStatus.ACTIVE && configurationChanged) {
          throw new BadRequestException('Save campaign changes first; a different super administrator must approve them before activation.');
        }
        if (dto.status === MissionStatus.ACTIVE) {
          if (before.approvalStatus !== MissionApprovalStatus.APPROVED || !before.approvedByUserId) {
            throw new BadRequestException('A campaign requires independent super-administrator approval before activation.');
          }
          if (nextBudget === null || nextBudget - before.issuedPoints - before.reservedPoints < nextReward) {
            throw new BadRequestException('Campaign has no remaining approved points budget.');
          }
          if (endsAt && endsAt <= new Date()) {
            throw new BadRequestException('An expired campaign cannot be activated.');
          }
          if (rewardExpiresAt && rewardExpiresAt <= new Date()) {
            throw new BadRequestException('A campaign with an elapsed reward expiry date cannot be activated.');
          }
        }
        if (before.status === MissionStatus.ENDED && dto.status && dto.status !== MissionStatus.ENDED) {
          throw new BadRequestException('An ended campaign cannot be reopened; create a new campaign version.');
        }

        const data: Prisma.MissionUpdateInput = {};
        if (dto.title !== undefined) data.title = dto.title;
        if (dto.description !== undefined) data.description = dto.description;
        if (dto.status !== undefined) data.status = dto.status;
        if (dto.cadence !== undefined) data.cadence = dto.cadence;
        if (dto.trigger !== undefined) data.trigger = dto.trigger;
        if (dto.targetCount !== undefined) data.targetCount = dto.targetCount;
        if (dto.rewardAmount !== undefined) data.rewardAmount = nextReward;
        if (dto.budgetPoints !== undefined) data.budgetPoints = nextBudget;
        if (dto.startsAt !== undefined) data.startsAt = startsAt;
        if (dto.endsAt !== undefined) data.endsAt = endsAt;
        if (dto.rewardExpiresAt !== undefined) data.rewardExpiresAt = rewardExpiresAt;

        if (configurationChanged) {
          data.status = MissionStatus.PAUSED;
          data.approvalStatus = MissionApprovalStatus.PENDING_APPROVAL;
          data.createdBy = { connect: { id: actor.userId } };
          data.approvedBy = { disconnect: true };
          data.approvedAt = null;
        }

        const updated = await tx.mission.update({ where: { id: missionId }, data });
        await tx.adminAuditLog.create({
          data: {
            actorUserId: actor.userId,
            action: configurationChanged ? 'REWARD_CAMPAIGN_CHANGED_REQUIRES_APPROVAL' : 'REWARD_CAMPAIGN_STATUS_CHANGED',
            entityType: 'MISSION',
            entityId: missionId,
            reason: dto.reason.trim(),
            before: snapshot(before) as Prisma.InputJsonValue,
            after: snapshot(updated) as Prisma.InputJsonValue,
          },
        });
        return snapshot(updated);
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This change conflicts with an existing campaign configuration.');
      }
      throw error;
    }
  }

  async approve(actor: AuthenticatedUser, missionId: string, dto: AdminMissionDecisionDto) {
    this.assertSuperAdmin(actor);
    return this.prisma.$transaction(async (tx) => {
      const mission = await tx.mission.findUnique({ where: { id: missionId } });
      if (!mission) throw new NotFoundException('Campaign not found.');
      if (mission.approvalStatus !== MissionApprovalStatus.PENDING_APPROVAL) {
        throw new BadRequestException('Only a campaign awaiting approval can be approved.');
      }
      if (mission.createdByUserId === actor.userId) {
        throw new ForbiddenException('The campaign creator or last editor cannot approve their own campaign.');
      }
      if (mission.budgetPoints === null || mission.budgetPoints - mission.issuedPoints < mission.rewardAmount) {
        throw new BadRequestException('Configure a valid campaign budget with at least one reward remaining before approval.');
      }

      const changed = await tx.mission.updateMany({
        where: { id: missionId, approvalStatus: MissionApprovalStatus.PENDING_APPROVAL, createdByUserId: mission.createdByUserId, budgetPoints: mission.budgetPoints, issuedPoints: mission.issuedPoints, reservedPoints: mission.reservedPoints, updatedAt: mission.updatedAt },
        data: {
          approvalStatus: MissionApprovalStatus.APPROVED,
          approvedByUserId: actor.userId,
          approvedAt: new Date(),
        },
      });
      if (changed.count !== 1) throw new ConflictException('Campaign changed while approval was being processed.');

      const after = await tx.mission.findUniqueOrThrow({ where: { id: missionId } });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId,
          action: 'REWARD_CAMPAIGN_APPROVED',
          entityType: 'MISSION',
          entityId: missionId,
          reason: dto.reason.trim(),
          before: snapshot(mission) as Prisma.InputJsonValue,
          after: snapshot(after) as Prisma.InputJsonValue,
        },
      });
      return snapshot(after);
    });
  }

  async reject(actor: AuthenticatedUser, missionId: string, dto: AdminMissionDecisionDto) {
    this.assertSuperAdmin(actor);
    return this.prisma.$transaction(async (tx) => {
      const mission = await tx.mission.findUnique({ where: { id: missionId } });
      if (!mission) throw new NotFoundException('Campaign not found.');
      if (mission.approvalStatus !== MissionApprovalStatus.PENDING_APPROVAL) {
        throw new BadRequestException('Only a campaign awaiting approval can be rejected.');
      }
      if (mission.createdByUserId === actor.userId) {
        throw new ForbiddenException('The campaign creator or last editor cannot reject their own campaign.');
      }
      const changed = await tx.mission.updateMany({
        where: { id: missionId, approvalStatus: MissionApprovalStatus.PENDING_APPROVAL, createdByUserId: mission.createdByUserId, updatedAt: mission.updatedAt },
        data: { approvalStatus: MissionApprovalStatus.REJECTED, status: MissionStatus.PAUSED },
      });
      if (changed.count !== 1) throw new ConflictException('Campaign changed while rejection was being processed.');
      const after = await tx.mission.findUniqueOrThrow({ where: { id: missionId } });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId,
          action: 'REWARD_CAMPAIGN_REJECTED',
          entityType: 'MISSION',
          entityId: missionId,
          reason: dto.reason.trim(),
          before: snapshot(mission) as Prisma.InputJsonValue,
          after: snapshot(after) as Prisma.InputJsonValue,
        },
      });
      return snapshot(after);
    });
  }

  async listAuditLogs(limit = 50, cursor?: string) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const rows = await this.prisma.adminAuditLog.findMany({
      take: safeLimit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: { actor: { select: { id: true, email: true, displayName: true } } },
    });
    const hasMore = rows.length > safeLimit;
    const items = rows.slice(0, safeLimit).map((row) => ({
      id: row.id,
      actor: row.actor,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      reason: row.reason,
      before: row.before,
      after: row.after,
      createdAt: row.createdAt,
    }));
    return { items, nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null };
  }

  private assertSupportedMission(trigger: string, cadence: string, targetCount: number) {
    if (trigger !== 'DAILY_CHECK_IN' || cadence !== 'DAILY' || targetCount !== 1) {
      throw new BadRequestException('Only one-step daily check-in campaigns are enabled until additional trusted event verifiers are implemented.');
    }
  }

  private assertDateWindow(startsAt: Date | null, endsAt: Date | null) {
    if (startsAt && endsAt && endsAt <= startsAt) {
      throw new BadRequestException('Campaign end time must be later than its start time.');
    }
  }

  private assertSuperAdmin(actor: AuthenticatedUser) {
    if (actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a super administrator can approve or reject reward campaigns.');
    }
  }
}
