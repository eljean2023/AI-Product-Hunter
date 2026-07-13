-- Data migration: rename TEAM_MEMBER_INVITED -> TEAM_MEMBER_ADDED before the enum is narrowed.
ALTER TABLE "ActivityLog" ALTER COLUMN "type" TYPE TEXT;
UPDATE "ActivityLog" SET "type" = 'TEAM_MEMBER_ADDED' WHERE "type" = 'TEAM_MEMBER_INVITED';

ALTER TABLE "TenantNotification" ALTER COLUMN "type" TYPE TEXT;
UPDATE "TenantNotification" SET "type" = 'TEAM_MEMBER_ADDED' WHERE "type" = 'TEAM_MEMBER_INVITED';

-- Data migration: drop stale never-accepted email invites (INVITED status no longer exists).
DELETE FROM "TeamMember" WHERE "status" = 'INVITED';

-- AlterEnum
BEGIN;
CREATE TYPE "ActivityType_new" AS ENUM ('LEAD_CREATED', 'LEAD_STATUS_CHANGED', 'LEAD_SCORED', 'APPOINTMENT_SCHEDULED', 'NOTE_ADDED', 'SALES_STATUS_CHANGED', 'FOLLOWUP_SCHEDULED', 'NOTIFICATION_SENT', 'USER_REGISTERED', 'USER_LOGIN', 'TEAM_MEMBER_ADDED', 'TEAM_MEMBER_REMOVED', 'SUBSCRIPTION_PROVISIONED', 'SUBSCRIPTION_ACTIVATED', 'SUBSCRIPTION_CANCELED', 'PAYMENT_RECEIVED', 'PAYMENT_FAILED', 'STRIPE_SYNC_COMPLETED', 'TRIAL_EXTENDED', 'TRIAL_ENDED', 'TRIAL_RESET', 'TRIAL_LENGTH_CHANGED');
ALTER TABLE "ActivityLog" ALTER COLUMN "type" TYPE "ActivityType_new" USING ("type"::"ActivityType_new");
ALTER TYPE "ActivityType" RENAME TO "ActivityType_old";
ALTER TYPE "ActivityType_new" RENAME TO "ActivityType";
DROP TYPE "public"."ActivityType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "TeamMemberStatus_new" AS ENUM ('ACTIVE', 'REMOVED');
ALTER TABLE "public"."TeamMember" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "TeamMember" ALTER COLUMN "status" TYPE "TeamMemberStatus_new" USING ("status"::text::"TeamMemberStatus_new");
ALTER TYPE "TeamMemberStatus" RENAME TO "TeamMemberStatus_old";
ALTER TYPE "TeamMemberStatus_new" RENAME TO "TeamMemberStatus";
DROP TYPE "public"."TeamMemberStatus_old";
ALTER TABLE "TeamMember" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "TenantNotificationType_new" AS ENUM ('LEAD_CREATED', 'LEAD_HOT', 'LEAD_STATUS_CHANGED', 'APPOINTMENT_SCHEDULED', 'TEAM_MEMBER_ADDED', 'TEAM_MEMBER_REMOVED');
ALTER TABLE "TenantNotification" ALTER COLUMN "type" TYPE "TenantNotificationType_new" USING ("type"::"TenantNotificationType_new");
ALTER TYPE "TenantNotificationType" RENAME TO "TenantNotificationType_old";
ALTER TYPE "TenantNotificationType_new" RENAME TO "TenantNotificationType";
DROP TYPE "public"."TenantNotificationType_old";
COMMIT;

-- DropIndex
DROP INDEX "TeamMember_inviteTokenHash_key";

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "assignedToId" TEXT;

-- AlterTable
ALTER TABLE "TeamMember" DROP COLUMN "inviteTokenExpiresAt",
DROP COLUMN "inviteTokenHash",
ALTER COLUMN "status" SET DEFAULT 'ACTIVE';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Lead_companyId_assignedToId_idx" ON "Lead"("companyId", "assignedToId");

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
