import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MissionApprovalStatus, MissionCadence, MissionTrigger, Prisma, RewardLedgerType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const currentPeriodKey = (cadence: MissionCadence, now: Date): string => {
  if (cadence === 'ONCE') return 'once';
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (cadence === 'DAILY') return date.toISOString().slice(0, 10);
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - day + 1);
  return date.toISOString().slice(0, 10);
};

const isUniqueConstraintError = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

@Injectable()
export class RewardsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(userId: string) {
    const now = new Date();
    const account = await this.prisma.rewardAccount.upsert({
      where: { userId },
      update: {},
      create: { userId },
      select: { pointsBalance: true },
    });

    const missions = await this.prisma.mission.findMany({
      where: {
        OR: [
          {
            status: 'ACTIVE',
            approvalStatus: MissionApprovalStatus.APPROVED,
            budgetPoints: { not: null },
            AND: [
              { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
              { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
              { OR: [{ rewardExpiresAt: null }, { rewardExpiresAt: { gt: now } }] },
            ],
          },
          {
            progress: {
              some: { userId, completedAt: { not: null }, claimedAt: null },
            },
          },
        ],
      },
      orderBy: [{ createdAt: 'asc' }],
    });

    const periodKeys = missions.map((mission) => ({
      missionId: mission.id,
      periodKey: currentPeriodKey(mission.cadence, now),
    }));
    const progressRows = missions.length
      ? await this.prisma.missionProgress.findMany({
          where: {
            userId,
            missionId: { in: missions.map((mission) => mission.id) },
            OR: [
              ...periodKeys.map((period) => ({
                missionId: period.missionId,
                periodKey: period.periodKey,
              })),
              { completedAt: { not: null }, claimedAt: null },
            ],
          },
          orderBy: { createdAt: 'asc' },
        })
      : [];
    const recentEntries = await this.prisma.rewardLedgerEntry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        type: true,
        amount: true,
        balanceAfter: true,
        description: true,
        createdAt: true,
        expiresAt: true,
      },
    });

    return {
      economy: 'NON_REDEEMABLE_POINTS',
      pointsBalance: account.pointsBalance.toString(),
      missions: missions.map((mission) => {
        const periodKey = currentPeriodKey(mission.cadence, now);
        const pendingProgress = progressRows.find(
          (row) => row.missionId === mission.id && row.completedAt && !row.claimedAt,
        );
        const currentProgress = progressRows.find(
          (row) => row.missionId === mission.id && row.periodKey === periodKey,
        );
        const progress = pendingProgress ?? currentProgress;
        return {
          id: mission.id,
          slug: mission.slug,
          title: mission.title,
          description: mission.description,
          rewardExpiresAt: progress ? progress.rewardExpiresAtSnapshot : mission.rewardExpiresAt,
          cadence: mission.cadence,
          trigger: mission.trigger,
          targetCount: mission.targetCount,
          rewardAmount: (progress?.rewardAmountSnapshot ?? mission.rewardAmount).toString(),
          periodKey: progress?.periodKey ?? periodKey,
          progress: progress?.progress ?? 0,
          completedAt: progress?.completedAt ?? null,
          claimedAt: progress?.claimedAt ?? null,
          canClaim: Boolean(progress?.completedAt && !progress.claimedAt),
        };
      }),
      recentEntries: recentEntries.map((entry) => ({
        ...entry,
        amount: entry.amount.toString(),
        balanceAfter: entry.balanceAfter.toString(),
      })),
    };
  }

  async checkIn(userId: string) {
    const now = new Date();
    const mission = await this.prisma.mission.findFirst({
      where: {
        trigger: MissionTrigger.DAILY_CHECK_IN,
        cadence: MissionCadence.DAILY,
        targetCount: 1,
        status: 'ACTIVE',
        approvalStatus: MissionApprovalStatus.APPROVED,
        budgetPoints: { not: null },
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
          { OR: [{ rewardExpiresAt: null }, { rewardExpiresAt: { gt: now } }] },
        ],
      },
    });
    if (!mission) throw new NotFoundException('Daily check-in is not available.');

    const periodKey = currentPeriodKey(mission.cadence, now);
    try {
      const progress = await this.prisma.$transaction(async (tx) => {
        // Reserve the reward when the user earns it, not when they later claim it.
        // This prevents other users' claims from consuming already-earned rewards.
        const reservation = await tx.$queryRaw<Array<{ id: string }>>`
          UPDATE "Mission"
          SET "reservedPoints" = "reservedPoints" + ${mission.rewardAmount},
              "status" = CASE
                WHEN "budgetPoints" - "issuedPoints" - ("reservedPoints" + ${mission.rewardAmount}) < "rewardAmount"
                  THEN 'PAUSED'::"MissionStatus"
                ELSE "status"
              END
          WHERE "id" = ${mission.id}
            AND "status" = 'ACTIVE'
            AND "approvalStatus" = 'APPROVED'
            AND "budgetPoints" IS NOT NULL
            AND "issuedPoints" + "reservedPoints" + ${mission.rewardAmount} <= "budgetPoints"
            AND ("startsAt" IS NULL OR "startsAt" <= ${now})
            AND ("endsAt" IS NULL OR "endsAt" >= ${now})
          RETURNING "id"
        `;
        if (reservation.length !== 1) {
          throw new BadRequestException('This campaign has no remaining points budget for a new check-in.');
        }

        return tx.missionProgress.create({
          data: {
            userId,
            missionId: mission.id,
            periodKey,
            progress: 1,
            rewardAmountSnapshot: mission.rewardAmount,
            rewardExpiresAtSnapshot: mission.rewardExpiresAt,
            completedAt: now,
          },
        });
      });
      return {
        success: true,
        alreadyCheckedIn: false,
        missionId: mission.id,
        periodKey,
        completedAt: progress.completedAt,
        message: 'Daily check-in completed. Your reward is reserved; claim it from the mission card.',
      };
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;
      const existing = await this.prisma.missionProgress.findUnique({
        where: {
          userId_missionId_periodKey: { userId, missionId: mission.id, periodKey },
        },
        select: { completedAt: true },
      });
      return {
        success: true,
        alreadyCheckedIn: true,
        missionId: mission.id,
        periodKey,
        completedAt: existing?.completedAt ?? null,
        message: 'You have already checked in for this UTC day.',
      };
    }
  }

  async claimMission(userId: string, missionId: string) {
    const now = new Date();
    const mission = await this.prisma.mission.findUnique({ where: { id: missionId } });
    if (!mission) throw new NotFoundException('Mission not found.');

    const progress = await this.prisma.missionProgress.findFirst({
      where: { userId, missionId, completedAt: { not: null }, claimedAt: null },
      orderBy: { createdAt: 'asc' },
    });
    if (!progress) {
      const latestClaimed = await this.prisma.missionProgress.findFirst({
        where: { userId, missionId, claimedAt: { not: null } },
        orderBy: { createdAt: 'desc' },
      });
      if (latestClaimed) {
        const previous = await this.prisma.rewardLedgerEntry.findUnique({
          where: { idempotencyKey: 'mission-claim:' + latestClaimed.id },
          select: { amount: true, balanceAfter: true, createdAt: true },
        });
        if (previous) {
          return {
            success: true,
            economy: 'NON_REDEEMABLE_POINTS',
            missionId,
            alreadyClaimed: true,
            amount: previous.amount.toString(),
            pointsBalance: previous.balanceAfter.toString(),
            claimedAt: previous.createdAt,
          };
        }
      }
      throw new BadRequestException('Complete this mission before claiming its reward.');
    }
    if (progress.rewardAmountSnapshot <= 0n) {
      throw new BadRequestException('This mission has an invalid reward configuration.');
    }
    const idempotencyKey = 'mission-claim:' + progress.id;
    const result = await this.prisma.$transaction(async (tx) => {
      const claimLock = await tx.missionProgress.updateMany({
        where: { id: progress.id, userId, claimedAt: null, completedAt: { not: null } },
        data: { claimedAt: now },
      });

      if (claimLock.count === 0) {
        const previous = await tx.rewardLedgerEntry.findUnique({
          where: { idempotencyKey },
          select: { amount: true, balanceAfter: true, createdAt: true },
        });
        if (!previous) throw new BadRequestException('This mission reward has already been claimed.');
        return {
          alreadyClaimed: true,
          amount: previous.amount.toString(),
          pointsBalance: previous.balanceAfter.toString(),
          claimedAt: previous.createdAt,
        };
      }

      // Reserve the campaign allocation atomically in PostgreSQL. This conditional
      // update serializes concurrent claims and prevents issued points exceeding budget.
      // Convert the previously reserved amount into issued points. This is
      // atomic with the user credit and ledger entry; it does not consume budget twice.
      const budgetReservation = await tx.$queryRaw<Array<{ id: string }>>`
        UPDATE "Mission"
        SET "issuedPoints" = "issuedPoints" + ${progress.rewardAmountSnapshot},
            "reservedPoints" = "reservedPoints" - ${progress.rewardAmountSnapshot},
            "status" = CASE
              WHEN "budgetPoints" - ("issuedPoints" + ${progress.rewardAmountSnapshot})
                   - ("reservedPoints" - ${progress.rewardAmountSnapshot}) < "rewardAmount"
                THEN 'PAUSED'::"MissionStatus"
              ELSE "status"
            END
        WHERE "id" = ${mission.id}
          AND "budgetPoints" IS NOT NULL
          AND "reservedPoints" >= ${progress.rewardAmountSnapshot}
        RETURNING "id"
      `;
      if (budgetReservation.length !== 1) {
        throw new BadRequestException('The earned reward has no matching campaign budget reservation.');
      }

      const account = await tx.rewardAccount.upsert({
        where: { userId },
        update: { pointsBalance: { increment: progress.rewardAmountSnapshot } },
        create: { userId, pointsBalance: progress.rewardAmountSnapshot },
        select: { id: true, pointsBalance: true },
      });

      const entry = await tx.rewardLedgerEntry.create({
        data: {
          userId,
          accountId: account.id,
          missionId: mission.id,
          type: RewardLedgerType.MISSION_CLAIM,
          amount: progress.rewardAmountSnapshot,
          balanceAfter: account.pointsBalance,
          idempotencyKey,
          description: 'Mission reward: ' + mission.title,
          metadata: { periodKey: progress.periodKey, missionSlug: mission.slug },
          expiresAt: progress.rewardExpiresAtSnapshot,
        },
      });

      return {
        alreadyClaimed: false,
        amount: entry.amount.toString(),
        pointsBalance: entry.balanceAfter.toString(),
        claimedAt: entry.createdAt,
      };
    });

    return {
      success: true,
      economy: 'NON_REDEEMABLE_POINTS',
      missionId,
      ...result,
    };
  }
}
