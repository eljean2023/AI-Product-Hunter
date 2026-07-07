-- CreateEnum
CREATE TYPE "PlatformEventType" AS ENUM ('COMPANY_REGISTERED', 'USER_REGISTERED', 'TRIAL_STARTED', 'TRIAL_CONVERTED_TO_PAID', 'TRIAL_EXPIRED', 'SUBSCRIPTION_PURCHASED', 'SUBSCRIPTION_UPGRADED', 'SUBSCRIPTION_DOWNGRADED', 'SUBSCRIPTION_RENEWED', 'PAYMENT_SUCCEEDED', 'PAYMENT_FAILED', 'SUBSCRIPTION_CANCELED', 'COMPANY_SUSPENDED', 'COMPANY_REACTIVATED', 'WEBHOOK_FAILED', 'SYSTEM_ERROR');

-- CreateEnum
CREATE TYPE "PlatformEventPriority" AS ENUM ('INFO', 'SUCCESS', 'WARNING', 'ERROR', 'CRITICAL');

-- CreateEnum
CREATE TYPE "PlatformEventCategory" AS ENUM ('BUSINESS', 'PAYMENT', 'SYSTEM', 'SECURITY');

-- CreateTable
CREATE TABLE "PlatformEvent" (
    "id" TEXT NOT NULL,
    "type" "PlatformEventType" NOT NULL,
    "priority" "PlatformEventPriority" NOT NULL,
    "category" "PlatformEventCategory" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "metadata" JSONB,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlatformEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MobileDevice" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "platform" "PushPlatformType" NOT NULL,
    "deviceName" TEXT,
    "deviceId" TEXT NOT NULL,
    "fcmToken" TEXT NOT NULL,
    "lastSeen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastIp" TEXT,
    "appVersion" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MobileDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlatformEvent_type_idx" ON "PlatformEvent"("type");

-- CreateIndex
CREATE INDEX "PlatformEvent_priority_idx" ON "PlatformEvent"("priority");

-- CreateIndex
CREATE INDEX "PlatformEvent_category_idx" ON "PlatformEvent"("category");

-- CreateIndex
CREATE INDEX "PlatformEvent_createdAt_idx" ON "PlatformEvent"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "MobileDevice_deviceId_key" ON "MobileDevice"("deviceId");

-- CreateIndex
CREATE INDEX "MobileDevice_userId_idx" ON "MobileDevice"("userId");

-- CreateIndex
CREATE INDEX "MobileDevice_companyId_idx" ON "MobileDevice"("companyId");

-- AddForeignKey
ALTER TABLE "MobileDevice" ADD CONSTRAINT "MobileDevice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MobileDevice" ADD CONSTRAINT "MobileDevice_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

