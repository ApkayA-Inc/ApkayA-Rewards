CREATE TYPE "MissionStatus" AS ENUM ('ACTIVE', 'PAUSED', 'ENDED');
CREATE TYPE "MissionCadence" AS ENUM ('ONCE', 'DAILY', 'WEEKLY');
CREATE TYPE "MissionTrigger" AS ENUM ('DAILY_CHECK_IN', 'PROFILE_COMPLETION', 'VERIFIED_AD_VIEW', 'VERIFIED_REFERRAL', 'PAPER_TRADE');
CREATE TYPE "RewardLedgerType" AS ENUM ('MISSION_CLAIM', 'ADMIN_ADJUSTMENT', 'REVERSAL');

CREATE TABLE "RewardAccount" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "pointsBalance" BIGINT NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RewardAccount_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RewardAccount_userId_key" ON "RewardAccount"("userId");
CREATE INDEX "RewardAccount_updatedAt_idx" ON "RewardAccount"("updatedAt");
ALTER TABLE "RewardAccount" ADD CONSTRAINT "RewardAccount_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Mission" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "status" "MissionStatus" NOT NULL DEFAULT 'ACTIVE',
  "cadence" "MissionCadence" NOT NULL DEFAULT 'ONCE',
  "trigger" "MissionTrigger" NOT NULL,
  "targetCount" INTEGER NOT NULL DEFAULT 1,
  "rewardAmount" BIGINT NOT NULL,
  "startsAt" TIMESTAMP(3),
  "endsAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Mission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Mission_slug_key" ON "Mission"("slug");
CREATE INDEX "Mission_status_startsAt_endsAt_idx" ON "Mission"("status", "startsAt", "endsAt");
CREATE INDEX "Mission_trigger_status_idx" ON "Mission"("trigger", "status");
CREATE UNIQUE INDEX "Mission_single_active_daily_check_in_key" ON "Mission"("trigger")
  WHERE "trigger" = 'DAILY_CHECK_IN' AND "cadence" = 'DAILY' AND "status" = 'ACTIVE';

CREATE TABLE "MissionProgress" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "missionId" TEXT NOT NULL,
  "periodKey" TEXT NOT NULL,
  "progress" INTEGER NOT NULL DEFAULT 0,
  "rewardAmountSnapshot" BIGINT NOT NULL,
  "completedAt" TIMESTAMP(3),
  "claimedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MissionProgress_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MissionProgress_userId_missionId_periodKey_key" ON "MissionProgress"("userId", "missionId", "periodKey");
CREATE INDEX "MissionProgress_userId_claimedAt_idx" ON "MissionProgress"("userId", "claimedAt");
CREATE INDEX "MissionProgress_missionId_completedAt_idx" ON "MissionProgress"("missionId", "completedAt");
ALTER TABLE "MissionProgress" ADD CONSTRAINT "MissionProgress_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MissionProgress" ADD CONSTRAINT "MissionProgress_missionId_fkey"
  FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "RewardLedgerEntry" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "missionId" TEXT,
  "type" "RewardLedgerType" NOT NULL,
  "amount" BIGINT NOT NULL,
  "balanceAfter" BIGINT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RewardLedgerEntry_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RewardLedgerEntry_idempotencyKey_key" ON "RewardLedgerEntry"("idempotencyKey");
CREATE INDEX "RewardLedgerEntry_userId_createdAt_idx" ON "RewardLedgerEntry"("userId", "createdAt");
CREATE INDEX "RewardLedgerEntry_accountId_createdAt_idx" ON "RewardLedgerEntry"("accountId", "createdAt");
CREATE INDEX "RewardLedgerEntry_missionId_idx" ON "RewardLedgerEntry"("missionId");
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_amount_nonzero_check" CHECK ("amount" <> 0);
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_balanceAfter_nonnegative_check" CHECK ("balanceAfter" >= 0);
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_accountId_fkey"
  FOREIGN KEY ("accountId") REFERENCES "RewardAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_missionId_fkey"
  FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "RewardAccount" ADD CONSTRAINT "RewardAccount_pointsBalance_nonnegative_check" CHECK ("pointsBalance" >= 0);
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_targetCount_positive_check" CHECK ("targetCount" > 0);
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_rewardAmount_positive_check" CHECK ("rewardAmount" > 0);
ALTER TABLE "MissionProgress" ADD CONSTRAINT "MissionProgress_progress_nonnegative_check" CHECK ("progress" >= 0);
ALTER TABLE "MissionProgress" ADD CONSTRAINT "MissionProgress_rewardAmountSnapshot_positive_check" CHECK ("rewardAmountSnapshot" > 0);

INSERT INTO "Mission" ("id", "slug", "title", "description", "status", "cadence", "trigger", "targetCount", "rewardAmount", "createdAt", "updatedAt")
VALUES ('mission_daily_check_in', 'daily-check-in', 'Daily check-in', 'Check in once per UTC day to earn non-redeemable reward points.', 'ACTIVE', 'DAILY', 'DAILY_CHECK_IN', 1, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);


CREATE FUNCTION prevent_reward_ledger_mutation() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Reward ledger entries are immutable; append a compensating entry instead.';
END;
$$;

CREATE TRIGGER "RewardLedgerEntry_immutable"
BEFORE UPDATE OR DELETE ON "RewardLedgerEntry"
FOR EACH ROW EXECUTE FUNCTION prevent_reward_ledger_mutation();
