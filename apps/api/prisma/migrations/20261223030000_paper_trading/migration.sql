CREATE TYPE "PaperOrderSide" AS ENUM ('BUY', 'SELL');
CREATE TYPE "PaperOrderType" AS ENUM ('MARKET');
CREATE TYPE "PaperOrderStatus" AS ENUM ('FILLED');
CREATE TYPE "PaperCashEntryType" AS ENUM ('INITIAL_ALLOCATION', 'BUY_EXECUTION', 'SELL_EXECUTION');

CREATE TABLE "PaperAccount" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "cashBalanceMicros" BIGINT NOT NULL DEFAULT 10000000000,
  "dailyOrderCount" INTEGER NOT NULL DEFAULT 0,
  "dailyOrderDate" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PaperAccount_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PaperAccount_userId_key" ON "PaperAccount"("userId");
CREATE INDEX "PaperAccount_updatedAt_idx" ON "PaperAccount"("updatedAt");
ALTER TABLE "PaperAccount" ADD CONSTRAINT "PaperAccount_cash_nonnegative_check" CHECK ("cashBalanceMicros" >= 0);
ALTER TABLE "PaperAccount" ADD CONSTRAINT "PaperAccount_daily_order_count_check" CHECK ("dailyOrderCount" BETWEEN 0 AND 20);
ALTER TABLE "PaperAccount" ADD CONSTRAINT "PaperAccount_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "PaperInstrument" (
  "id" TEXT NOT NULL,
  "symbol" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "baseAsset" TEXT NOT NULL,
  "quoteAsset" TEXT NOT NULL DEFAULT 'USD',
  "referencePriceMicros" BIGINT NOT NULL,
  "quantityDecimals" INTEGER NOT NULL DEFAULT 8,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PaperInstrument_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PaperInstrument_symbol_key" ON "PaperInstrument"("symbol");
CREATE INDEX "PaperInstrument_isActive_symbol_idx" ON "PaperInstrument"("isActive", "symbol");
ALTER TABLE "PaperInstrument" ADD CONSTRAINT "PaperInstrument_price_positive_check" CHECK ("referencePriceMicros" > 0);
ALTER TABLE "PaperInstrument" ADD CONSTRAINT "PaperInstrument_decimals_range_check" CHECK ("quantityDecimals" BETWEEN 0 AND 12);

CREATE TABLE "PaperPosition" (
  "id" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "instrumentId" TEXT NOT NULL,
  "quantityUnits" BIGINT NOT NULL DEFAULT 0,
  "averageEntryPriceMicros" BIGINT NOT NULL DEFAULT 0,
  "costBasisMicros" BIGINT NOT NULL DEFAULT 0,
  "realizedPnlMicros" BIGINT NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PaperPosition_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PaperPosition_accountId_instrumentId_key" ON "PaperPosition"("accountId", "instrumentId");
CREATE INDEX "PaperPosition_accountId_quantityUnits_idx" ON "PaperPosition"("accountId", "quantityUnits");
ALTER TABLE "PaperPosition" ADD CONSTRAINT "PaperPosition_quantity_nonnegative_check" CHECK ("quantityUnits" >= 0);
ALTER TABLE "PaperPosition" ADD CONSTRAINT "PaperPosition_average_entry_nonnegative_check" CHECK ("averageEntryPriceMicros" >= 0);
ALTER TABLE "PaperPosition" ADD CONSTRAINT "PaperPosition_cost_basis_nonnegative_check" CHECK ("costBasisMicros" >= 0);
ALTER TABLE "PaperPosition" ADD CONSTRAINT "PaperPosition_accountId_fkey"
  FOREIGN KEY ("accountId") REFERENCES "PaperAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PaperPosition" ADD CONSTRAINT "PaperPosition_instrumentId_fkey"
  FOREIGN KEY ("instrumentId") REFERENCES "PaperInstrument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "PaperOrder" (
  "id" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "instrumentId" TEXT NOT NULL,
  "side" "PaperOrderSide" NOT NULL,
  "orderType" "PaperOrderType" NOT NULL DEFAULT 'MARKET',
  "status" "PaperOrderStatus" NOT NULL DEFAULT 'FILLED',
  "quantityUnits" BIGINT NOT NULL,
  "quotePriceMicros" BIGINT NOT NULL,
  "executionPriceMicros" BIGINT NOT NULL,
  "notionalMicros" BIGINT NOT NULL,
  "feeMicros" BIGINT NOT NULL,
  "spreadBps" INTEGER NOT NULL,
  "slippageBps" INTEGER NOT NULL,
  "quoteSource" TEXT NOT NULL,
  "quoteAsOf" TIMESTAMP(3) NOT NULL,
  "realizedPnlMicros" BIGINT NOT NULL DEFAULT 0,
  "idempotencyKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaperOrder_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PaperOrder_idempotencyKey_key" ON "PaperOrder"("idempotencyKey");
CREATE INDEX "PaperOrder_userId_createdAt_idx" ON "PaperOrder"("userId", "createdAt");
CREATE INDEX "PaperOrder_accountId_createdAt_idx" ON "PaperOrder"("accountId", "createdAt");
CREATE INDEX "PaperOrder_instrumentId_createdAt_idx" ON "PaperOrder"("instrumentId", "createdAt");
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_quantity_positive_check" CHECK ("quantityUnits" > 0);
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_prices_positive_check" CHECK ("quotePriceMicros" > 0 AND "executionPriceMicros" > 0);
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_notional_positive_check" CHECK ("notionalMicros" > 0);
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_fee_nonnegative_check" CHECK ("feeMicros" >= 0);
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_bps_nonnegative_check" CHECK ("spreadBps" >= 0 AND "slippageBps" >= 0);
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_accountId_fkey"
  FOREIGN KEY ("accountId") REFERENCES "PaperAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaperOrder" ADD CONSTRAINT "PaperOrder_instrumentId_fkey"
  FOREIGN KEY ("instrumentId") REFERENCES "PaperInstrument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "PaperCashLedgerEntry" (
  "id" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "orderId" TEXT,
  "type" "PaperCashEntryType" NOT NULL,
  "amountMicros" BIGINT NOT NULL,
  "balanceAfterMicros" BIGINT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaperCashLedgerEntry_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PaperCashLedgerEntry_orderId_key" ON "PaperCashLedgerEntry"("orderId");
CREATE UNIQUE INDEX "PaperCashLedgerEntry_idempotencyKey_key" ON "PaperCashLedgerEntry"("idempotencyKey");
CREATE INDEX "PaperCashLedgerEntry_userId_createdAt_idx" ON "PaperCashLedgerEntry"("userId", "createdAt");
CREATE INDEX "PaperCashLedgerEntry_accountId_createdAt_idx" ON "PaperCashLedgerEntry"("accountId", "createdAt");
ALTER TABLE "PaperCashLedgerEntry" ADD CONSTRAINT "PaperCashLedgerEntry_amount_nonzero_check" CHECK ("amountMicros" <> 0);
ALTER TABLE "PaperCashLedgerEntry" ADD CONSTRAINT "PaperCashLedgerEntry_balance_nonnegative_check" CHECK ("balanceAfterMicros" >= 0);
ALTER TABLE "PaperCashLedgerEntry" ADD CONSTRAINT "PaperCashLedgerEntry_accountId_fkey"
  FOREIGN KEY ("accountId") REFERENCES "PaperAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaperCashLedgerEntry" ADD CONSTRAINT "PaperCashLedgerEntry_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaperCashLedgerEntry" ADD CONSTRAINT "PaperCashLedgerEntry_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "PaperOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "PaperInstrument" ("id", "symbol", "name", "baseAsset", "quoteAsset", "referencePriceMicros", "quantityDecimals", "isActive", "createdAt", "updatedAt")
VALUES
  ('paper_btc_usd', 'BTC/USD', 'Bitcoin / US Dollar (synthetic)', 'BTC', 'USD', 65000000000, 8, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('paper_eth_usd', 'ETH/USD', 'Ethereum / US Dollar (synthetic)', 'ETH', 'USD', 3500000000, 8, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('paper_sol_usd', 'SOL/USD', 'Solana / US Dollar (synthetic)', 'SOL', 'USD', 150000000, 8, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

CREATE FUNCTION prevent_paper_ledger_mutation() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Paper trading cash ledger entries are immutable.';
END;
$$;

CREATE TRIGGER "PaperCashLedgerEntry_immutable"
BEFORE UPDATE OR DELETE ON "PaperCashLedgerEntry"
FOR EACH ROW EXECUTE FUNCTION prevent_paper_ledger_mutation();

CREATE TRIGGER "PaperOrder_immutable"
BEFORE UPDATE OR DELETE ON "PaperOrder"
FOR EACH ROW EXECUTE FUNCTION prevent_paper_ledger_mutation();
