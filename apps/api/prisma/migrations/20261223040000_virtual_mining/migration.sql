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
