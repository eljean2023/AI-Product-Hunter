-- Backfill migration, not a new feature. Same drift-repair rationale as
-- 20260706170000_backfill_push_subscription_drift, found in the same drift-detection pass
-- (`prisma migrate dev` reported these once the previous backfill unblocked shadow-db replay
-- far enough to compute a full diff): these were added directly against the database with no
-- corresponding migration file, so a from-empty replay doesn't reproduce them.
--
-- `ADD VALUE IF NOT EXISTS` / `ADD COLUMN IF NOT EXISTS` / `IF NOT EXISTS` on the index make
-- every statement a no-op against the real database, which already has all of the below.

ALTER TYPE "ActivityType" ADD VALUE IF NOT EXISTS 'TEAM_MEMBER_INVITED';
ALTER TYPE "ActivityType" ADD VALUE IF NOT EXISTS 'TEAM_MEMBER_REMOVED';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'SUPER_ADMIN';
ALTER TYPE "NotificationChannel" ADD VALUE IF NOT EXISTS 'SMS';

ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "isDemo" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS "Lead_companyId_isDemo_idx" ON "Lead"("companyId", "isDemo");
