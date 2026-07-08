-- Backfill migration, not a new feature.
--
-- PushPlatformType, PushSubscriptionStatus, UniversalPushSubscription, and StripeWebhookEvent
-- were introduced directly against the database at some point before this migrations folder
-- captured them (confirmed by diffing an empty-schema replay of the full migration history
-- against the live database: these four objects came back as drift, present live with no
-- migration file anywhere creating them). 20260706180000_add_platform_events references
-- "PushPlatformType" for MobileDevice.platform, so replaying the migration history from empty
-- (as `prisma migrate dev` does in its shadow database) fails at that migration with
-- `type "PushPlatformType" does not exist` — this migration exists to fix that replay, not to
-- change the live database, which already has all of the below.
--
-- Every statement is guarded to be a no-op against a database that already has the object (the
-- real dev/prod database) while still creating it from scratch when replayed from empty (the
-- shadow database). Needed to unblock adding MobileRefreshToken in the next migration.

DO $$ BEGIN
    CREATE TYPE "PushPlatformType" AS ENUM ('IOS', 'ANDROID');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PushSubscriptionStatus" AS ENUM ('ACTIVE', 'DISABLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "StripeWebhookEvent" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StripeWebhookEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "StripeWebhookEvent_eventId_key" ON "StripeWebhookEvent"("eventId");

CREATE TABLE IF NOT EXISTS "UniversalPushSubscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "companyId" TEXT,
    "endpoint" TEXT NOT NULL,
    "authKey" TEXT NOT NULL,
    "p256dhKey" TEXT NOT NULL,
    "platformType" "PushPlatformType" NOT NULL,
    "status" "PushSubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UniversalPushSubscription_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "UniversalPushSubscription_endpoint_key" ON "UniversalPushSubscription"("endpoint");
CREATE INDEX IF NOT EXISTS "UniversalPushSubscription_companyId_idx" ON "UniversalPushSubscription"("companyId");
CREATE INDEX IF NOT EXISTS "UniversalPushSubscription_status_idx" ON "UniversalPushSubscription"("status");
CREATE INDEX IF NOT EXISTS "UniversalPushSubscription_userId_idx" ON "UniversalPushSubscription"("userId");

DO $$ BEGIN
    ALTER TABLE "UniversalPushSubscription" ADD CONSTRAINT "UniversalPushSubscription_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE "UniversalPushSubscription" ADD CONSTRAINT "UniversalPushSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
