ALTER TABLE "Mission"
  ADD COLUMN "rewardExpiresAt" TIMESTAMP(3);

CREATE INDEX "Mission_rewardExpiresAt_idx" ON "Mission"("rewardExpiresAt");

ALTER TABLE "MissionProgress"
  ADD COLUMN "rewardExpiresAtSnapshot" TIMESTAMP(3);

ALTER TABLE "RewardLedgerEntry"
  ADD COLUMN "expiresAt" TIMESTAMP(3),
  ADD COLUMN "reversesEntryId" TEXT;

CREATE INDEX "RewardLedgerEntry_expiresAt_type_idx"
  ON "RewardLedgerEntry"("expiresAt", "type");
CREATE INDEX "RewardLedgerEntry_reversesEntryId_idx"
  ON "RewardLedgerEntry"("reversesEntryId");
ALTER TABLE "RewardLedgerEntry"
  ADD CONSTRAINT "RewardLedgerEntry_reversesEntryId_fkey"
  FOREIGN KEY ("reversesEntryId") REFERENCES "RewardLedgerEntry"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RewardLedgerEntry"
  ADD CONSTRAINT "RewardLedgerEntry_reversal_reference_sign_check"
  CHECK ("reversesEntryId" IS NULL OR ("type" = 'REVERSAL' AND "amount" < 0));

CREATE TYPE "RewardFraudCaseStatus" AS ENUM ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED');
CREATE TYPE "RewardFraudCaseSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "RewardFraudCaseCategory" AS ENUM (
  'SUSPICIOUS_ACTIVITY',
  'DUPLICATE_REWARD',
  'REFERRAL_ABUSE',
  'PROVIDER_EVENT',
  'EXPIRY_BALANCE_SHORTFALL',
  'OTHER'
);
CREATE TYPE "RewardReversalRequestStatus" AS ENUM ('PENDING_APPROVAL', 'REJECTED', 'APPLIED');

CREATE TABLE "RewardFraudCase" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "status" "RewardFraudCaseStatus" NOT NULL DEFAULT 'OPEN',
  "severity" "RewardFraudCaseSeverity" NOT NULL,
  "category" "RewardFraudCaseCategory" NOT NULL,
  "summary" TEXT NOT NULL,
  "evidence" JSONB,
  "dedupeKey" TEXT,
  "createdByUserId" TEXT NOT NULL,
  "assignedToUserId" TEXT,
  "resolvedByUserId" TEXT,
  "resolutionNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "resolvedAt" TIMESTAMP(3),
  CONSTRAINT "RewardFraudCase_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RewardFraudCase_dedupeKey_key" ON "RewardFraudCase"("dedupeKey");
CREATE INDEX "RewardFraudCase_status_severity_createdAt_idx" ON "RewardFraudCase"("status", "severity", "createdAt");
CREATE INDEX "RewardFraudCase_userId_createdAt_idx" ON "RewardFraudCase"("userId", "createdAt");
CREATE INDEX "RewardFraudCase_assignedToUserId_status_idx" ON "RewardFraudCase"("assignedToUserId", "status");
ALTER TABLE "RewardFraudCase"
  ADD CONSTRAINT "RewardFraudCase_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardFraudCase_createdByUserId_fkey"
    FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardFraudCase_assignedToUserId_fkey"
    FOREIGN KEY ("assignedToUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardFraudCase_resolvedByUserId_fkey"
    FOREIGN KEY ("resolvedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "RewardFraudCaseEntry" (
  "id" TEXT NOT NULL,
  "caseId" TEXT NOT NULL,
  "ledgerEntryId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RewardFraudCaseEntry_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RewardFraudCaseEntry_caseId_ledgerEntryId_key"
  ON "RewardFraudCaseEntry"("caseId", "ledgerEntryId");
CREATE INDEX "RewardFraudCaseEntry_ledgerEntryId_idx" ON "RewardFraudCaseEntry"("ledgerEntryId");
ALTER TABLE "RewardFraudCaseEntry"
  ADD CONSTRAINT "RewardFraudCaseEntry_caseId_fkey"
    FOREIGN KEY ("caseId") REFERENCES "RewardFraudCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardFraudCaseEntry_ledgerEntryId_fkey"
    FOREIGN KEY ("ledgerEntryId") REFERENCES "RewardLedgerEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "RewardReversalRequest" (
  "id" TEXT NOT NULL,
  "sourceEntryId" TEXT NOT NULL,
  "caseId" TEXT,
  "amount" BIGINT NOT NULL,
  "status" "RewardReversalRequestStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
  "reason" TEXT NOT NULL,
  "decisionReason" TEXT,
  "requestedByUserId" TEXT NOT NULL,
  "reviewedByUserId" TEXT,
  "appliedLedgerEntryId" TEXT,
  "idempotencyKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "reviewedAt" TIMESTAMP(3),
  CONSTRAINT "RewardReversalRequest_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "RewardReversalRequest_amount_positive_check" CHECK ("amount" > 0)
);
CREATE UNIQUE INDEX "RewardReversalRequest_appliedLedgerEntryId_key"
  ON "RewardReversalRequest"("appliedLedgerEntryId");
CREATE UNIQUE INDEX "RewardReversalRequest_idempotencyKey_key"
  ON "RewardReversalRequest"("idempotencyKey");
CREATE INDEX "RewardReversalRequest_status_createdAt_idx"
  ON "RewardReversalRequest"("status", "createdAt");
CREATE INDEX "RewardReversalRequest_sourceEntryId_status_idx"
  ON "RewardReversalRequest"("sourceEntryId", "status");
CREATE INDEX "RewardReversalRequest_caseId_idx" ON "RewardReversalRequest"("caseId");
ALTER TABLE "RewardReversalRequest"
  ADD CONSTRAINT "RewardReversalRequest_sourceEntryId_fkey"
    FOREIGN KEY ("sourceEntryId") REFERENCES "RewardLedgerEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardReversalRequest_caseId_fkey"
    FOREIGN KEY ("caseId") REFERENCES "RewardFraudCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardReversalRequest_requestedByUserId_fkey"
    FOREIGN KEY ("requestedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardReversalRequest_reviewedByUserId_fkey"
    FOREIGN KEY ("reviewedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RewardReversalRequest_appliedLedgerEntryId_fkey"
    FOREIGN KEY ("appliedLedgerEntryId") REFERENCES "RewardLedgerEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
