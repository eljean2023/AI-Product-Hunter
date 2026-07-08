-- CreateEnum
CREATE TYPE "TenantNotificationType" AS ENUM ('LEAD_CREATED', 'LEAD_HOT', 'LEAD_STATUS_CHANGED', 'APPOINTMENT_SCHEDULED', 'TEAM_MEMBER_INVITED', 'TEAM_MEMBER_REMOVED');

-- CreateTable
CREATE TABLE "TenantNotification" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "userId" TEXT,
    "leadId" TEXT,
    "type" "TenantNotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "metadata" JSONB,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenantNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TenantNotification_companyId_idx" ON "TenantNotification"("companyId");

-- CreateIndex
CREATE INDEX "TenantNotification_userId_idx" ON "TenantNotification"("userId");

-- CreateIndex
CREATE INDEX "TenantNotification_leadId_idx" ON "TenantNotification"("leadId");

-- CreateIndex
CREATE INDEX "TenantNotification_createdAt_idx" ON "TenantNotification"("createdAt");

-- AddForeignKey
ALTER TABLE "TenantNotification" ADD CONSTRAINT "TenantNotification_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenantNotification" ADD CONSTRAINT "TenantNotification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenantNotification" ADD CONSTRAINT "TenantNotification_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;
