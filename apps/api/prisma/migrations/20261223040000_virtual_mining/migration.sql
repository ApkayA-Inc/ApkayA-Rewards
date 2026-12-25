CREATE TYPE "VirtualMiningSessionStatus" AS ENUM ('ACTIVE', 'STOPPED');

CREATE TABLE "VirtualMiningSession" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "status" "VirtualMiningSessionStatus" NOT NULL DEFAULT 'ACTIVE',
  "hashRateHps" INTEGER NOT NULL DEFAULT 100,
  "outputRateMicrounitsPerHour" BIGINT NOT NULL DEFAULT 1000000,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "stoppedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "accruedMicrounits" BIGINT NOT NULL DEFAULT 0,
  "lastAccruedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VirtualMiningSession_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "VirtualMiningSession_userId_createdAt_idx" ON "VirtualMiningSession"("userId", "createdAt");
CREATE INDEX "VirtualMiningSession_userId_status_idx" ON "VirtualMiningSession"("userId", "status");
CREATE UNIQUE INDEX "VirtualMiningSession_one_active_per_user_key" ON "VirtualMiningSession"("userId") WHERE "status" = 'ACTIVE';
ALTER TABLE "VirtualMiningSession" ADD CONSTRAINT "VirtualMiningSession_hashrate_positive_check" CHECK ("hashRateHps" > 0);
ALTER TABLE "VirtualMiningSession" ADD CONSTRAINT "VirtualMiningSession_rate_positive_check" CHECK ("outputRateMicrounitsPerHour" > 0);
ALTER TABLE "VirtualMiningSession" ADD CONSTRAINT "VirtualMiningSession_stopped_at_check" CHECK (("status" = 'ACTIVE' AND "stoppedAt" IS NULL) OR ("status" = 'STOPPED' AND "stoppedAt" IS NOT NULL));
ALTER TABLE "VirtualMiningSession" ADD CONSTRAINT "VirtualMiningSession_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "VirtualMiningLedgerEntry" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "amountMicrounits" BIGINT NOT NULL,
  "balanceAfterMicrounits" BIGINT NOT NULL,
  "periodStart" TIMESTAMP(3) NOT NULL,
  "periodEnd" TIMESTAMP(3) NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VirtualMiningLedgerEntry_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "VirtualMiningLedgerEntry_idempotencyKey_key" ON "VirtualMiningLedgerEntry"("idempotencyKey");
CREATE INDEX "VirtualMiningLedgerEntry_userId_createdAt_idx" ON "VirtualMiningLedgerEntry"("userId", "createdAt");
CREATE INDEX "VirtualMiningLedgerEntry_sessionId_createdAt_idx" ON "VirtualMiningLedgerEntry"("sessionId", "createdAt");
ALTER TABLE "VirtualMiningLedgerEntry" ADD CONSTRAINT "VirtualMiningLedgerEntry_amount_positive_check" CHECK ("amountMicrounits" > 0);
ALTER TABLE "VirtualMiningLedgerEntry" ADD CONSTRAINT "VirtualMiningLedgerEntry_period_check" CHECK ("periodEnd" > "periodStart");
ALTER TABLE "VirtualMiningLedgerEntry" ADD CONSTRAINT "VirtualMiningLedgerEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "VirtualMiningLedgerEntry" ADD CONSTRAINT "VirtualMiningLedgerEntry_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "VirtualMiningSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "VirtualMiningSession" ADD CONSTRAINT "VirtualMiningSession_accrued_nonnegative_check" CHECK ("accruedMicrounits" >= 0);
