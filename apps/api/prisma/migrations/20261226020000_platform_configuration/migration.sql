CREATE TYPE "PlatformConfigStatus" AS ENUM ('DRAFT', 'APPROVED', 'PUBLISHED', 'SUPERSEDED', 'REJECTED');

CREATE TABLE "PlatformConfigVersion" (
  "id" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "baseVersion" INTEGER,
  "status" "PlatformConfigStatus" NOT NULL DEFAULT 'DRAFT',
  "config" JSONB NOT NULL,
  "reason" TEXT NOT NULL,
  "approvalReason" TEXT,
  "rejectionReason" TEXT,
  "createdById" TEXT NOT NULL,
  "approvedById" TEXT,
  "publishedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "approvedAt" TIMESTAMP(3),
  "publishedAt" TIMESTAMP(3),
  "supersededAt" TIMESTAMP(3),
  CONSTRAINT "PlatformConfigVersion_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlatformConfigVersion_version_key" ON "PlatformConfigVersion"("version");
CREATE INDEX "PlatformConfigVersion_status_createdAt_idx" ON "PlatformConfigVersion"("status", "createdAt");
CREATE INDEX "PlatformConfigVersion_baseVersion_status_idx" ON "PlatformConfigVersion"("baseVersion", "status");
CREATE INDEX "PlatformConfigVersion_createdById_createdAt_idx" ON "PlatformConfigVersion"("createdById", "createdAt");

ALTER TABLE "PlatformConfigVersion"
  ADD CONSTRAINT "PlatformConfigVersion_createdById_fkey"
  FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PlatformConfigVersion"
  ADD CONSTRAINT "PlatformConfigVersion_approvedById_fkey"
  FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PlatformConfigVersion"
  ADD CONSTRAINT "PlatformConfigVersion_publishedById_fkey"
  FOREIGN KEY ("publishedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- The currently published configuration is a single atomic pointer.
CREATE UNIQUE INDEX "PlatformConfigVersion_single_published_key" ON "PlatformConfigVersion" ("status") WHERE "status" = 'PUBLISHED';
