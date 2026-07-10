-- CreateTable
CREATE TABLE "SubscriptionPlanPrice" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "monthlyPrice" DECIMAL(65,30) NOT NULL,
    "setupFee" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "stripePriceId" TEXT,
    "stripeSetupFeePriceId" TEXT,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubscriptionPlanPrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SubscriptionPlanPrice_planId_idx" ON "SubscriptionPlanPrice"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionPlanPrice_planId_currency_key" ON "SubscriptionPlanPrice"("planId", "currency");

-- AddForeignKey
ALTER TABLE "SubscriptionPlanPrice" ADD CONSTRAINT "SubscriptionPlanPrice_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
