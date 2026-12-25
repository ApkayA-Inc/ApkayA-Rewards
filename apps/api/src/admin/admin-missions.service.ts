import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { Mission, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';

const snapshot = (mission: Mission) => ({
  id: mission.id,
  slug: mission.slug,
  title: mission.title,
  description: mission.description,
  status: mission.status,
  cadence: mission.cadence,
  trigger: mission.trigger,
  targetCount: mission.targetCount,
  rewardAmount: mission.rewardAmount.toString(),
  startsAt: mission.startsAt?.toISOString() ?? null,
  endsAt: mission.endsAt?.toISOString() ?? null,
});

@Injectable()
export class AdminMissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const missions = await this.prisma.mission.findMany({ orderBy: { createdAt: 'desc' } });
    return missions.map(snapshot);
  }

  async create(actorUserId: string, dto: CreateMissionDto) {
    const startsAt = dto.startsAt ? new Date(dto.startsAt) : null;
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
    this.assertDateWindow(startsAt, endsAt);
    if (dto.trigger !== 'DAILY_CHECK_IN' || dto.cadence !== 'DAILY' || dto.targetCount !== 1) {
      throw new BadRequestException('Only one-step daily check-in missions are enabled until additional trusted event verifiers are implemented.');
    }

    const data = {
      slug: dto.slug,
      title: dto.title,
      description: dto.description,
      status: dto.status,
      cadence: dto.cadence,
      trigger: dto.trigger,
      targetCount: dto.targetCount,
      rewardAmount: BigInt(dto.rewardAmount),
      startsAt,
      endsAt,
    };

    try {
      const mission = await this.prisma.$transaction(async (tx) => {
        const created = await tx.mission.create({ data });
        await tx.adminAuditLog.create({
          data: {
            actorUserId,
            action: 'MISSION_CREATED',
            entityType: 'MISSION',
            entityId: created.id,
            reason: dto.reason,
            after: snapshot(created) as Prisma.InputJsonValue,
          },
        });
        return created;
      });
      return snapshot(mission);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A mission with this slug already exists.');
      }
      throw error;
    }
  }

  async update(actorUserId: string, missionId: string, dto: UpdateMissionDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
      const before = await tx.mission.findUnique({ where: { id: missionId } });
      if (!before) throw new NotFoundException('Mission not found.');

      if (dto.cadence !== undefined || dto.trigger !== undefined || dto.targetCount !== undefined) {
        const existingProgress = await tx.missionProgress.count({ where: { missionId } });
        if (existingProgress > 0) {
          throw new BadRequestException('Cadence, trigger and target cannot change after a mission has recorded user progress.');
        }
      }

      const nextTrigger = dto.trigger ?? before.trigger;
      const nextCadence = dto.cadence ?? before.cadence;
      const nextTargetCount = dto.targetCount ?? before.targetCount;
      if (nextTrigger !== 'DAILY_CHECK_IN' || nextCadence !== 'DAILY' || nextTargetCount !== 1) {
        throw new BadRequestException('Only one-step daily check-in missions are enabled until additional trusted event verifiers are implemented.');
      }

      const startsAt = dto.startsAt ? new Date(dto.startsAt) : before.startsAt;
      const endsAt = dto.endsAt ? new Date(dto.endsAt) : before.endsAt;
      this.assertDateWindow(startsAt, endsAt);

      const data: Prisma.MissionUpdateInput = {};
      if (dto.title !== undefined) data.title = dto.title;
      if (dto.description !== undefined) data.description = dto.description;
      if (dto.status !== undefined) data.status = dto.status;
      if (dto.cadence !== undefined) data.cadence = dto.cadence;
      if (dto.trigger !== undefined) data.trigger = dto.trigger;
      if (dto.targetCount !== undefined) data.targetCount = dto.targetCount;
      if (dto.rewardAmount !== undefined) data.rewardAmount = BigInt(dto.rewardAmount);
      if (dto.startsAt !== undefined) data.startsAt = startsAt;
      if (dto.endsAt !== undefined) data.endsAt = endsAt;

      const updated = await tx.mission.update({ where: { id: missionId }, data });
      await tx.adminAuditLog.create({
        data: {
          actorUserId,
          action: 'MISSION_UPDATED',
          entityType: 'MISSION',
          entityId: missionId,
          reason: dto.reason,
          before: snapshot(before) as Prisma.InputJsonValue,
          after: snapshot(updated) as Prisma.InputJsonValue,
        },
      });
      return snapshot(updated);
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This change conflicts with an existing active mission configuration.');
      }
      throw error;
    }
  }

  async listAuditLogs(limit = 50, cursor?: string) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const rows = await this.prisma.adminAuditLog.findMany({
      take: safeLimit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        actor: { select: { id: true, email: true, displayName: true } },
      },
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

  private assertDateWindow(startsAt: Date | null, endsAt: Date | null) {
    if (startsAt && endsAt && endsAt <= startsAt) {
      throw new BadRequestException('Mission end time must be later than its start time.');
    }
  }
}
