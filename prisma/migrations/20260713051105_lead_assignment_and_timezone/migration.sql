-- AlterEnum
ALTER TYPE "ActivityType" ADD VALUE 'LEAD_ASSIGNED';

-- AlterEnum
ALTER TYPE "TenantNotificationType" ADD VALUE 'LEAD_ASSIGNED';
ALTER TYPE "TenantNotificationType" ADD VALUE 'FOLLOWUP_DUE';

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "timezone" TEXT NOT NULL DEFAULT 'UTC';

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "followUpReminderSentAt" TIMESTAMP(3);
