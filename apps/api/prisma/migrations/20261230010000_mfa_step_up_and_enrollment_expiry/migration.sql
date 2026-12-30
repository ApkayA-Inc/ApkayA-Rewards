ALTER TABLE "AuthSession"
  ADD COLUMN "mfaVerifiedAt" TIMESTAMP(3);

ALTER TABLE "User"
  ADD COLUMN "mfaPendingSecretExpiresAt" TIMESTAMP(3);
