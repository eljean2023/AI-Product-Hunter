-- CreateEnum
CREATE TYPE "LeadChannelType" AS ENUM ('EMBED_FORM', 'WEBHOOK');

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "source" TEXT;

-- CreateTable
CREATE TABLE "LeadChannel" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "type" "LeadChannelType" NOT NULL,
    "token" TEXT NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadChannel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LeadChannel_token_key" ON "LeadChannel"("token");

-- CreateIndex
CREATE INDEX "LeadChannel_companyId_idx" ON "LeadChannel"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "LeadChannel_companyId_type_key" ON "LeadChannel"("companyId", "type");

-- AddForeignKey
ALTER TABLE "LeadChannel" ADD CONSTRAINT "LeadChannel_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

