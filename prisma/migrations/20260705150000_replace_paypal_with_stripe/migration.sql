-- AlterTable
ALTER TABLE "Company" RENAME COLUMN "paypalCustomerId" TO "stripeCustomerId";
ALTER TABLE "Company" RENAME COLUMN "paypalSubscriptionId" TO "stripeSubscriptionId";

-- AlterTable
ALTER TABLE "SubscriptionPlan" RENAME COLUMN "paypalPlanId" TO "stripePriceId";
ALTER TABLE "SubscriptionPlan" ADD COLUMN     "stripeProductId" TEXT;
ALTER TABLE "SubscriptionPlan" ADD COLUMN     "stripeSetupFeePriceId" TEXT;

-- RenameTable
ALTER TABLE "PayPalWebhookEvent" RENAME TO "StripeWebhookEvent";
ALTER TABLE "StripeWebhookEvent" RENAME CONSTRAINT "PayPalWebhookEvent_pkey" TO "StripeWebhookEvent_pkey";
ALTER INDEX "PayPalWebhookEvent_eventId_key" RENAME TO "StripeWebhookEvent_eventId_key";

-- AlterTable
ALTER TABLE "SubscriptionPayment" RENAME COLUMN "paypalSaleId" TO "stripePaymentId";
ALTER TABLE "SubscriptionPayment" RENAME COLUMN "paypalSubscriptionId" TO "stripeSubscriptionId";
ALTER INDEX "SubscriptionPayment_paypalSaleId_key" RENAME TO "SubscriptionPayment_stripePaymentId_key";

-- AlterEnum
ALTER TYPE "ActivityType" RENAME VALUE 'PAYPAL_SYNC_COMPLETED' TO 'STRIPE_SYNC_COMPLETED';
