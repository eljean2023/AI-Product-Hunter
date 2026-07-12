-- CreateEnum
CREATE TYPE "SalesStatus" AS ENUM ('NEW', 'ATTEMPTED_CONTACT', 'CONTACTED', 'FOLLOW_UP_SCHEDULED', 'NEGOTIATING', 'WON', 'LOST');

-- CreateEnum
CREATE TYPE "NextActionType" AS ENUM ('CALL', 'EMAIL', 'WHATSAPP', 'MEETING', 'DEMO', 'PROPOSAL', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ActivityType" ADD VALUE 'SALES_STATUS_CHANGED';
ALTER TYPE "ActivityType" ADD VALUE 'FOLLOWUP_SCHEDULED';

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "salesStatus" "SalesStatus" NOT NULL DEFAULT 'NEW',
ADD COLUMN     "nextAction" "NextActionType",
ADD COLUMN     "followUpAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Lead_salesStatus_idx" ON "Lead"("salesStatus");

-- CreateIndex
CREATE INDEX "Lead_companyId_followUpAt_idx" ON "Lead"("companyId", "followUpAt");
