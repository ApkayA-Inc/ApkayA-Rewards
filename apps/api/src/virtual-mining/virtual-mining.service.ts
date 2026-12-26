import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const MICROS_PER_CREDIT = 1_000_000n;
const MILLIS_PER_HOUR = 3_600_000n;
const MAX_POSTGRES_BIGINT = 9_223_372_036_854_775_807n;
const SIMULATED_HASH_RATE_HPS = 100;
const SIMULATED_OUTPUT_MICROS_PER_HOUR = MICROS_PER_CREDIT;
const OUTPUT_UNIT = 'SIMULATED_CREDITS';

@Injectable()
export class VirtualMiningService {
  constructor(private readonly prisma: PrismaService) {}

  private formatMicros(value: bigint): string {
    const whole = value / MICROS_PER_CREDIT;
    const fraction = (value % MICROS_PER_CREDIT).toString().padStart(6, '0');
    return whole.toString() + '.' + fraction;
  }

  private async accrueActiveSession(userId: string) {
    const session = await this.prisma.virtualMiningSession.findFirst({
      where: { userId, status: 'ACTIVE' },
    });
    if (!session) return null;

    const now = new Date();
    const elapsedMs = BigInt(Math.max(0, now.getTime() - session.lastAccruedAt.getTime()));
    const amount = (SIMULATED_OUTPUT_MICROS_PER_HOUR * elapsedMs) / MILLIS_PER_HOUR;
    if (amount <= 0n) return session;

    const nextBalance = session.accruedMicrounits + amount;
    if (nextBalance > MAX_POSTGRES_BIGINT) {
      throw new ConflictException('The simulated mining balance has reached its configured limit.');
    }

    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.virtualMiningSession.updateMany({
        where: {
          id: session.id,
          status: 'ACTIVE',
          lastAccruedAt: session.lastAccruedAt,
        },
        data: {
          accruedMicrounits: { increment: amount },
          lastAccruedAt: now,
        },
      });
      if (claimed.count !== 1) return;

      const idempotencyKey = session.id + ':' + session.lastAccruedAt.toISOString() + ':' + now.toISOString();
      await tx.virtualMiningLedgerEntry.create({
        data: {
          userId,
          sessionId: session.id,
          amountMicrounits: amount,
          balanceAfterMicrounits: nextBalance,
          periodStart: session.lastAccruedAt,
          periodEnd: now,
          idempotencyKey,
        },
      });
    });

    return this.prisma.virtualMiningSession.findUnique({ where: { id: session.id } });
  }

  async getMine(userId: string) {
    await this.accrueActiveSession(userId);

    const [activeSession, total, recentEntries] = await Promise.all([
      this.prisma.virtualMiningSession.findFirst({
        where: { userId, status: 'ACTIVE' },
        orderBy: { startedAt: 'desc' },
      }),
      this.prisma.virtualMiningSession.aggregate({
        where: { userId },
        _sum: { accruedMicrounits: true },
      }),
      this.prisma.virtualMiningLedgerEntry.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          amountMicrounits: true,
          balanceAfterMicrounits: true,
          periodStart: true,
          periodEnd: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      simulationOnly: true,
      realMining: false,
      tokenIssued: false,
      outputUnit: OUTPUT_UNIT,
      outputRatePerHour: this.formatMicros(SIMULATED_OUTPUT_MICROS_PER_HOUR),
      totalSimulatedCredits: this.formatMicros(total._sum.accruedMicrounits ?? 0n),
      activeSession: activeSession ? {
        id: activeSession.id,
        status: activeSession.status,
        simulatedHashRateHps: activeSession.hashRateHps,
        outputRatePerHour: this.formatMicros(activeSession.outputRateMicrounitsPerHour),
        accruedCredits: this.formatMicros(activeSession.accruedMicrounits),
        startedAt: activeSession.startedAt,
        lastAccruedAt: activeSession.lastAccruedAt,
      } : null,
      recentLedgerEntries: recentEntries.map((entry) => ({
        id: entry.id,
        amount: this.formatMicros(entry.amountMicrounits),
        balanceAfter: this.formatMicros(entry.balanceAfterMicrounits),
        periodStart: entry.periodStart,
        periodEnd: entry.periodEnd,
        createdAt: entry.createdAt,
      })),
    };
  }

  async start(userId: string) {
    await this.accrueActiveSession(userId);
    const existing = await this.prisma.virtualMiningSession.findFirst({
      where: { userId, status: 'ACTIVE' },
    });
    if (existing) {
      return {
        simulationOnly: true,
        alreadyActive: true,
        message: 'A virtual mining session is already active.',
        session: {
          id: existing.id,
          status: existing.status,
          simulatedHashRateHps: existing.hashRateHps,
          outputRatePerHour: this.formatMicros(existing.outputRateMicrounitsPerHour),
          startedAt: existing.startedAt,
        },
      };
    }

    try {
      const session = await this.prisma.virtualMiningSession.create({
        data: {
          userId,
          hashRateHps: SIMULATED_HASH_RATE_HPS,
          outputRateMicrounitsPerHour: SIMULATED_OUTPUT_MICROS_PER_HOUR,
          lastAccruedAt: new Date(),
        },
      });
      return {
        simulationOnly: true,
        message: 'Virtual mining simulation started.',
        session: {
          id: session.id,
          status: session.status,
          simulatedHashRateHps: session.hashRateHps,
          outputRatePerHour: this.formatMicros(session.outputRateMicrounitsPerHour),
          startedAt: session.startedAt,
        },
      };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const concurrentSession = await this.prisma.virtualMiningSession.findFirst({
          where: { userId, status: 'ACTIVE' },
        });
        if (concurrentSession) {
          return {
            simulationOnly: true,
            alreadyActive: true,
            message: 'A virtual mining session is already active.',
            session: {
              id: concurrentSession.id,
              status: concurrentSession.status,
              simulatedHashRateHps: concurrentSession.hashRateHps,
              outputRatePerHour: this.formatMicros(concurrentSession.outputRateMicrounitsPerHour),
              startedAt: concurrentSession.startedAt,
            },
          };
        }
      }
      throw error;
    }
  }

  async stop(userId: string) {
    await this.accrueActiveSession(userId);
    const active = await this.prisma.virtualMiningSession.findFirst({
      where: { userId, status: 'ACTIVE' },
    });
    if (!active) {
      const latest = await this.prisma.virtualMiningSession.findFirst({
        where: { userId },
        orderBy: { stoppedAt: 'desc' },
      });
      if (latest?.status === 'STOPPED') {
        return {
          simulationOnly: true,
          alreadyStopped: true,
          message: 'The virtual mining session is already stopped.',
          session: {
            id: latest.id,
            status: latest.status,
            accruedCredits: this.formatMicros(latest.accruedMicrounits),
            startedAt: latest.startedAt,
            stoppedAt: latest.stoppedAt,
          },
        };
      }
      throw new NotFoundException('There is no active virtual mining session.');
    }

    const stoppedAt = new Date();
    const result = await this.prisma.virtualMiningSession.updateMany({
      where: { id: active.id, userId, status: 'ACTIVE' },
      data: { status: 'STOPPED', stoppedAt },
    });
    if (result.count !== 1) {
      const concurrentResult = await this.prisma.virtualMiningSession.findUnique({
        where: { id: active.id },
      });
      if (concurrentResult?.status === 'STOPPED') {
        return {
          simulationOnly: true,
          alreadyStopped: true,
          message: 'The virtual mining session is already stopped.',
          session: {
            id: concurrentResult.id,
            status: concurrentResult.status,
            accruedCredits: this.formatMicros(concurrentResult.accruedMicrounits),
            startedAt: concurrentResult.startedAt,
            stoppedAt: concurrentResult.stoppedAt,
          },
        };
      }
      throw new ConflictException('The virtual mining session could not be stopped. Refresh and try again.');
    }

    const session = await this.prisma.virtualMiningSession.findUniqueOrThrow({ where: { id: active.id } });
    return {
      simulationOnly: true,
      message: 'Virtual mining simulation stopped.',
      session: {
        id: session.id,
        status: session.status,
        accruedCredits: this.formatMicros(session.accruedMicrounits),
        startedAt: session.startedAt,
        stoppedAt: session.stoppedAt,
      },
    };
  }
}
