import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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
  }

  async update(actorUserId: string, missionId: string, dto: UpdateMissionDto) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.mission.findUnique({ where: { id: missionId } });
      if (!before) throw new NotFoundException('Mission not found.');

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
  }

  private assertDateWindow(startsAt: Date | null, endsAt: Date | null) {
    if (startsAt && endsAt && endsAt <= startsAt) {
      throw new BadRequestException('Mission end time must be later than its start time.');
    }
  }
}
