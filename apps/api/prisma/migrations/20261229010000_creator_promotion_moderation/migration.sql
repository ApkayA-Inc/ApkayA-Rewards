CREATE TYPE "PromotionCampaignStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'REJECTED', 'PAUSED', 'CANCELLED');

CREATE TABLE "PromotionCampaign" (
  "id" TEXT NOT NULL,
  "creatorUserId" TEXT NOT NULL,
  "title" VARCHAR(120) NOT NULL,
  "description" VARCHAR(1000) NOT NULL,
  "destinationUrl" TEXT NOT NULL,
  "channelName" VARCHAR(100) NOT NULL,
  "targetCountries" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "language" VARCHAR(35),
  "startsAt" TIMESTAMP(3),
  "endsAt" TIMESTAMP(3),
  "status" "PromotionCampaignStatus" NOT NULL DEFAULT 'DRAFT',
  "creatorRightsConfirmed" BOOLEAN NOT NULL DEFAULT false,
  "policyAcceptedAt" TIMESTAMP(3),
  "submittedAt" TIMESTAMP(3),
  "reviewedByUserId" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "reviewReason" VARCHAR(1000),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PromotionCampaign_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PromotionCampaign_dates_check" CHECK ("startsAt" IS NULL OR "endsAt" IS NULL OR "endsAt" > "startsAt"),
  CONSTRAINT "PromotionCampaign_rights_check" CHECK ("status" NOT IN ('PENDING_REVIEW', 'APPROVED', 'PAUSED') OR ("creatorRightsConfirmed" = true AND "policyAcceptedAt" IS NOT NULL))
);

CREATE INDEX "PromotionCampaign_creatorUserId_createdAt_idx" ON "PromotionCampaign"("creatorUserId", "createdAt");
CREATE INDEX "PromotionCampaign_status_submittedAt_idx" ON "PromotionCampaign"("status", "submittedAt");
CREATE INDEX "PromotionCampaign_reviewedByUserId_reviewedAt_idx" ON "PromotionCampaign"("reviewedByUserId", "reviewedAt");

ALTER TABLE "PromotionCampaign"
  ADD CONSTRAINT "PromotionCampaign_creatorUserId_fkey"
    FOREIGN KEY ("creatorUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "PromotionCampaign_reviewedByUserId_fkey"
    FOREIGN KEY ("reviewedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
