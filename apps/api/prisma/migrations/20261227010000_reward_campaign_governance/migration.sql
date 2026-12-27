CREATE TYPE "MissionApprovalStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'REJECTED');

ALTER TABLE "Mission"
  ADD COLUMN "budgetPoints" BIGINT,
  ADD COLUMN "issuedPoints" BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN "reservedPoints" BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN "approvalStatus" "MissionApprovalStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
  ADD COLUMN "createdByUserId" TEXT,
  ADD COLUMN "approvedByUserId" TEXT,
  ADD COLUMN "approvedAt" TIMESTAMP(3);

-- Existing missions are paused until an operator assigns a finite budget and a
-- different SUPER_ADMIN approves them. Existing progress rows are retained.
UPDATE "Mission"
SET "status" = 'PAUSED',
    "approvalStatus" = 'PENDING_APPROVAL',
    "approvedByUserId" = NULL,
    "approvedAt" = NULL;

-- Reconstruct historical campaign issuance before enforcing new finite budgets.
UPDATE "Mission" AS mission
SET "issuedPoints" = COALESCE((
  SELECT SUM(entry."amount")
  FROM "RewardLedgerEntry" AS entry
  WHERE entry."missionId" = mission."id"
    AND entry."type" = 'MISSION_CLAIM'
    AND entry."amount" > 0
), 0),
"reservedPoints" = COALESCE((
  SELECT SUM(progress."rewardAmountSnapshot")
  FROM "MissionProgress" AS progress
  WHERE progress."missionId" = mission."id"
    AND progress."completedAt" IS NOT NULL
    AND progress."claimedAt" IS NULL
), 0);

ALTER TABLE "Mission"
  ADD CONSTRAINT "Mission_budgetPoints_positive_check"
    CHECK ("budgetPoints" IS NULL OR "budgetPoints" > 0),
  ADD CONSTRAINT "Mission_issuedPoints_nonnegative_check"
    CHECK ("issuedPoints" >= 0),
  ADD CONSTRAINT "Mission_reservedPoints_nonnegative_check"
    CHECK ("reservedPoints" >= 0),
  ADD CONSTRAINT "Mission_issuedPoints_within_budget_check"
    CHECK ("budgetPoints" IS NULL OR "issuedPoints" + "reservedPoints" <= "budgetPoints"),
  ADD CONSTRAINT "Mission_approved_requires_independent_actor_check"
    CHECK (
      "approvalStatus" <> 'APPROVED'
      OR (
        "approvedByUserId" IS NOT NULL
        AND "approvedAt" IS NOT NULL
        AND ("createdByUserId" IS NULL OR "approvedByUserId" <> "createdByUserId")
      )
    ),
  ADD CONSTRAINT "Mission_active_requires_approved_budget_check"
    CHECK (
      "status" <> 'ACTIVE'
      OR (
        "approvalStatus" = 'APPROVED'
        AND "approvedByUserId" IS NOT NULL
        AND "budgetPoints" IS NOT NULL
        AND "budgetPoints" - "issuedPoints" - "reservedPoints" >= "rewardAmount"
      )
    );

ALTER TABLE "Mission"
  ADD CONSTRAINT "Mission_createdByUserId_fkey"
    FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "Mission_approvedByUserId_fkey"
    FOREIGN KEY ("approvedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "Mission_approvalStatus_status_idx" ON "Mission"("approvalStatus", "status");
CREATE INDEX "Mission_createdByUserId_createdAt_idx" ON "Mission"("createdByUserId", "createdAt");
