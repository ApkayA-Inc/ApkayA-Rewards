import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  TooManyRequestsException,
} from '@nestjs/common';
import { PaperOrderSide, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PlacePaperOrderDto } from './dto/place-order.dto';

const QUANTITY_SCALE = 100_000_000n;
const POSTGRES_BIGINT_MAX = 9223372036854775807n;
const USD_SCALE = 1_000_000n;
const MAX_ORDER_NOTIONAL_MICROS = 1_000n * USD_SCALE;
const DAILY_ORDER_LIMIT = 20;
const FEE_BPS = 10;
const SPREAD_BPS = 10;
const SLIPPAGE_BPS = 5;
const QUOTE_SOURCE = 'SYNTHETIC_DEMO';

const parseQuantity = (value: string): bigint => {
  const [whole, fraction = ''] = value.split('.');
  const units = BigInt(whole) * QUANTITY_SCALE + BigInt((fraction + '00000000').slice(0, 8));
  if (units <= 0n) throw new BadRequestException('Order quantity must be greater than zero.');
  if (units > POSTGRES_BIGINT_MAX) throw new BadRequestException('Order quantity exceeds the supported range.');
  return units;
};

const formatUnits = (units: bigint, decimals = 8): string => {
  const scale = 10n ** BigInt(decimals);
  const whole = units / scale;
  const fraction = (units % scale).toString().padStart(decimals, '0').replace(/0+$/, '');
  return fraction ? whole.toString() + '.' + fraction : whole.toString();
};

const formatUsd = (micros: bigint): string => {
  const negative = micros < 0n;
  const absolute = negative ? -micros : micros;
  const whole = absolute / USD_SCALE;
  const fraction = (absolute % USD_SCALE).toString().padStart(6, '0').replace(/0+$/, '');
  return (negative ? '-' : '') + (fraction ? whole.toString() + '.' + fraction : whole.toString());
};

const isUniqueConstraintError = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

@Injectable()
export class PaperTradingService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureAccount(userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const account = await tx.paperAccount.upsert({
        where: { userId },
        update: {},
        create: { userId },
      });
      await tx.paperCashLedgerEntry.upsert({
        where: { idempotencyKey: 'paper-initial:' + userId },
        update: {},
        create: {
          accountId: account.id,
          userId,
          type: 'INITIAL_ALLOCATION',
          amountMicros: account.cashBalanceMicros,
          balanceAfterMicros: account.cashBalanceMicros,
          idempotencyKey: 'paper-initial:' + userId,
          description: 'Initial synthetic demo cash allocation',
        },
      });
      return account;
    });
  }

  private assertIdempotentRequest(
    existing: { userId: string; instrumentId: string; side: PaperOrderSide; quantityUnits: bigint },
    userId: string,
    dto: PlacePaperOrderDto,
  ) {
    if (existing.userId !== userId) {
      throw new ConflictException('This idempotency key belongs to another account.');
    }
    if (existing.instrumentId !== dto.instrumentId || existing.side !== dto.side || existing.quantityUnits !== parseQuantity(dto.quantity)) {
      throw new ConflictException('This idempotency key was already used for a different order request.');
    }
  }

  async getMarket() {
    const instruments = await this.prisma.paperInstrument.findMany({
      where: { isActive: true },
      orderBy: { symbol: 'asc' },
    });
    const asOf = new Date();
    return {
      mode: 'PAPER_TRADING',
      marketData: 'SYNTHETIC_DEMO',
      isSynthetic: true,
      asOf,
      instruments: instruments.map((instrument) => ({
        id: instrument.id,
        symbol: instrument.symbol,
        name: instrument.name,
        baseAsset: instrument.baseAsset,
        quoteAsset: instrument.quoteAsset,
        quantityDecimals: instrument.quantityDecimals,
        priceMicros: instrument.referencePriceMicros.toString(),
        priceUsd: formatUsd(instrument.referencePriceMicros),
        quoteSource: QUOTE_SOURCE,
        quoteAsOf: asOf,
      })),
    };
  }

  async getPortfolio(userId: string) {
    const account = await this.ensureAccount(userId);
    const [positions, orders] = await Promise.all([
      this.prisma.paperPosition.findMany({
        where: { accountId: account.id, quantityUnits: { gt: 0n } },
        include: { instrument: true },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.paperOrder.findMany({
        where: { userId },
        include: { instrument: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    const mappedPositions = positions.map((position) => {
      const marketValue = position.instrument.referencePriceMicros * position.quantityUnits / QUANTITY_SCALE;
      const costBasis = position.costBasisMicros;
      const unrealizedPnl = marketValue - costBasis;
      return {
        instrumentId: position.instrumentId,
        symbol: position.instrument.symbol,
        name: position.instrument.name,
        quantity: formatUnits(position.quantityUnits, position.instrument.quantityDecimals),
        quantityUnits: position.quantityUnits.toString(),
        averageEntryPriceUsd: formatUsd(position.averageEntryPriceMicros),
        marketPriceUsd: formatUsd(position.instrument.referencePriceMicros),
        marketValueMicros: marketValue.toString(),
        marketValueUsd: formatUsd(marketValue),
        unrealizedPnlMicros: unrealizedPnl.toString(),
        unrealizedPnlUsd: formatUsd(unrealizedPnl),
      };
    });

    const positionsValue = positions.reduce(
      (sum, position) => sum + position.instrument.referencePriceMicros * position.quantityUnits / QUANTITY_SCALE,
      0n,
    );

    return {
      accountType: 'SIMULATED_USD',
      isRealMoney: false,
      startingCashUsd: '10000',
      cashBalanceMicros: account.cashBalanceMicros.toString(),
      cashBalanceUsd: formatUsd(account.cashBalanceMicros),
      positionsValueMicros: positionsValue.toString(),
      positionsValueUsd: formatUsd(positionsValue),
      equityMicros: (account.cashBalanceMicros + positionsValue).toString(),
      equityUsd: formatUsd(account.cashBalanceMicros + positionsValue),
      positions: mappedPositions,
      recentOrders: orders.map((order) => ({
        id: order.id,
        symbol: order.instrument.symbol,
        side: order.side,
        quantity: formatUnits(order.quantityUnits, order.instrument.quantityDecimals),
        quotePriceUsd: formatUsd(order.quotePriceMicros),
        executionPriceUsd: formatUsd(order.executionPriceMicros),
        notionalUsd: formatUsd(order.notionalMicros),
        feeUsd: formatUsd(order.feeMicros),
        realizedPnlUsd: formatUsd(order.realizedPnlMicros),
        spreadBps: order.spreadBps,
        slippageBps: order.slippageBps,
        quoteSource: order.quoteSource,
        quoteAsOf: order.quoteAsOf,
        createdAt: order.createdAt,
      })),
    };
  }

  async placeOrder(userId: string, dto: PlacePaperOrderDto) {
    const existing = await this.prisma.paperOrder.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
      include: { instrument: true },
    });
    if (existing) {
      this.assertIdempotentRequest(existing, userId, dto);
      return this.orderResponse(existing, true);
    }

    await this.ensureAccount(userId);

    const instrument = await this.prisma.paperInstrument.findFirst({
      where: { id: dto.instrumentId, isActive: true },
    });
    if (!instrument) throw new NotFoundException('Paper-trading instrument is unavailable.');

    const quantityUnits = parseQuantity(dto.quantity);
    const now = new Date();
    const utcDayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const quotePriceMicros = instrument.referencePriceMicros;
    const adjustmentBps = Math.floor(SPREAD_BPS / 2) + SLIPPAGE_BPS;
    const executionPriceMicros = dto.side === PaperOrderSide.BUY
      ? quotePriceMicros * BigInt(10_000 + adjustmentBps) / 10_000n
      : quotePriceMicros * BigInt(10_000 - adjustmentBps) / 10_000n;
    const notionalMicros = executionPriceMicros * quantityUnits / QUANTITY_SCALE;
    if (notionalMicros <= 0n || notionalMicros > MAX_ORDER_NOTIONAL_MICROS) {
      throw new BadRequestException('Order notional must be greater than zero and no more than 1,000 simulated USD.');
    }
    const calculatedFee = notionalMicros * BigInt(FEE_BPS) / 10_000n;
    const feeMicros = calculatedFee > 0n ? calculatedFee : 1n;
    const debitOrCredit = dto.side === PaperOrderSide.BUY
      ? notionalMicros + feeMicros
      : notionalMicros - feeMicros;
    if (debitOrCredit <= 0n) throw new BadRequestException('Order size is too small after simulated fees.');

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const account = await tx.paperAccount.findUniqueOrThrow({ where: { userId } });
        await tx.paperAccount.updateMany({
          where: {
            id: account.id,
            OR: [{ dailyOrderDate: null }, { dailyOrderDate: { lt: utcDayStart } }],
          },
          data: { dailyOrderDate: utcDayStart, dailyOrderCount: 0 },
        });
        const orderSlot = await tx.paperAccount.updateMany({
          where: {
            id: account.id,
            dailyOrderDate: utcDayStart,
            dailyOrderCount: { lt: DAILY_ORDER_LIMIT },
          },
          data: { dailyOrderCount: { increment: 1 } },
        });
        if (orderSlot.count !== 1) {
          throw new TooManyRequestsException('Daily paper-trading order limit reached.');
        }

        let realizedPnlMicros = 0n;
        if (dto.side === PaperOrderSide.BUY) {
          const debited = await tx.paperAccount.updateMany({
            where: { id: account.id, cashBalanceMicros: { gte: debitOrCredit } },
            data: { cashBalanceMicros: { decrement: debitOrCredit } },
          });
          if (debited.count !== 1) throw new BadRequestException('Insufficient simulated cash balance.');

          const currentPosition = await tx.paperPosition.findUnique({
            where: { accountId_instrumentId: { accountId: account.id, instrumentId: instrument.id } },
          });
          if (currentPosition) {
            const newQuantity = currentPosition.quantityUnits + quantityUnits;
            const newCostBasis = currentPosition.costBasisMicros + debitOrCredit;
            const newAverage = newCostBasis * QUANTITY_SCALE / newQuantity;
            const positionUpdated = await tx.paperPosition.updateMany({
              where: {
                id: currentPosition.id,
                quantityUnits: currentPosition.quantityUnits,
                averageEntryPriceMicros: currentPosition.averageEntryPriceMicros,
                costBasisMicros: currentPosition.costBasisMicros,
              },
              data: { quantityUnits: newQuantity, averageEntryPriceMicros: newAverage, costBasisMicros: newCostBasis },
            });
            if (positionUpdated.count !== 1) {
              throw new ConflictException('A concurrent paper order changed this position. Retry with the same idempotency key.');
            }
          } else {
            await tx.paperPosition.create({
              data: {
                accountId: account.id,
                instrumentId: instrument.id,
                quantityUnits,
                averageEntryPriceMicros: debitOrCredit * QUANTITY_SCALE / quantityUnits,
                costBasisMicros: debitOrCredit,
              },
            });
          }
        } else {
          const position = await tx.paperPosition.findUnique({
            where: { accountId_instrumentId: { accountId: account.id, instrumentId: instrument.id } },
          });
          if (!position || position.quantityUnits < quantityUnits) {
            throw new BadRequestException('You cannot sell more than your simulated position.');
          }
          const costBasisPortion = quantityUnits === position.quantityUnits
            ? position.costBasisMicros
            : position.costBasisMicros * quantityUnits / position.quantityUnits;
          realizedPnlMicros = debitOrCredit - costBasisPortion;
          const remainingQuantity = position.quantityUnits - quantityUnits;
          const remainingCostBasis = position.costBasisMicros - costBasisPortion;
          const positionUpdated = await tx.paperPosition.updateMany({
            where: {
              id: position.id,
              quantityUnits: { equals: position.quantityUnits, gte: quantityUnits },
              averageEntryPriceMicros: position.averageEntryPriceMicros,
              costBasisMicros: position.costBasisMicros,
            },
            data: {
              quantityUnits: { decrement: quantityUnits },
              costBasisMicros: { decrement: costBasisPortion },
              averageEntryPriceMicros: remainingQuantity === 0n ? 0n : remainingCostBasis * QUANTITY_SCALE / remainingQuantity,
              realizedPnlMicros: { increment: realizedPnlMicros },
            },
          });
          if (positionUpdated.count !== 1) {
            throw new ConflictException('A concurrent paper order changed this position. Retry with the same idempotency key.');
          }
          await tx.paperAccount.update({
            where: { id: account.id },
            data: { cashBalanceMicros: { increment: debitOrCredit } },
          });
        }

        const updatedAccount = await tx.paperAccount.findUniqueOrThrow({
          where: { id: account.id },
          select: { id: true, cashBalanceMicros: true },
        });
        const order = await tx.paperOrder.create({
          data: {
            accountId: account.id,
            userId,
            instrumentId: instrument.id,
            side: dto.side,
            quantityUnits,
            quotePriceMicros,
            executionPriceMicros,
            notionalMicros,
            feeMicros,
            spreadBps: SPREAD_BPS,
            slippageBps: SLIPPAGE_BPS,
            quoteSource: QUOTE_SOURCE,
            quoteAsOf: now,
            realizedPnlMicros,
            idempotencyKey: dto.idempotencyKey,
          },
        });
        await tx.paperCashLedgerEntry.create({
          data: {
            accountId: account.id,
            userId,
            orderId: order.id,
            type: dto.side === PaperOrderSide.BUY ? 'BUY_EXECUTION' : 'SELL_EXECUTION',
            amountMicros: dto.side === PaperOrderSide.BUY ? -debitOrCredit : debitOrCredit,
            balanceAfterMicros: updatedAccount.cashBalanceMicros,
            idempotencyKey: 'paper-cash:' + dto.idempotencyKey,
            description: dto.side + ' ' + dto.quantity + ' ' + instrument.baseAsset,
          },
        });

        return { order, cashBalanceMicros: updatedAccount.cashBalanceMicros };
      });

      return {
        success: true,
        isRealMoney: false,
        alreadyProcessed: false,
        order: this.orderResponse({ ...result.order, instrument }, false).order,
        cashBalanceMicros: result.cashBalanceMicros.toString(),
        cashBalanceUsd: formatUsd(result.cashBalanceMicros),
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const duplicate = await this.prisma.paperOrder.findUnique({
          where: { idempotencyKey: dto.idempotencyKey },
          include: { instrument: true },
        });
        if (duplicate) {
          this.assertIdempotentRequest(duplicate, userId, dto);
          return this.orderResponse(duplicate, true);
        }
      }
      throw error;
    }
  }

  private orderResponse(order: {
    id: string; userId: string; side: PaperOrderSide; quantityUnits: bigint;
    quotePriceMicros: bigint; executionPriceMicros: bigint; notionalMicros: bigint;
    feeMicros: bigint; realizedPnlMicros: bigint; spreadBps: number; slippageBps: number; quoteSource: string; quoteAsOf: Date;
    createdAt: Date; instrument: { symbol: string; quantityDecimals: number };
  }, alreadyProcessed: boolean) {
    return {
      success: true,
      isRealMoney: false,
      alreadyProcessed,
      order: {
        id: order.id,
        symbol: order.instrument.symbol,
        side: order.side,
        quantity: formatUnits(order.quantityUnits, order.instrument.quantityDecimals),
        quotePriceUsd: formatUsd(order.quotePriceMicros),
        executionPriceUsd: formatUsd(order.executionPriceMicros),
        notionalUsd: formatUsd(order.notionalMicros),
        feeUsd: formatUsd(order.feeMicros),
        realizedPnlUsd: formatUsd(order.realizedPnlMicros),
        spreadBps: order.spreadBps,
        slippageBps: order.slippageBps,
        quoteSource: order.quoteSource,
        quoteAsOf: order.quoteAsOf,
        createdAt: order.createdAt,
      },
    };
  }
}
