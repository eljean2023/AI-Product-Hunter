-- AlterEnum
ALTER TYPE "EmailLogStatus" ADD VALUE 'DELIVERED';
ALTER TYPE "EmailLogStatus" ADD VALUE 'OPENED';
ALTER TYPE "EmailLogStatus" ADD VALUE 'CLICKED';
ALTER TYPE "EmailLogStatus" ADD VALUE 'BOUNCED';

-- AlterTable
ALTER TABLE "EmailLog" ADD COLUMN     "resendId" TEXT,
ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "openedAt" TIMESTAMP(3),
ADD COLUMN     "clickedAt" TIMESTAMP(3),
ADD COLUMN     "bouncedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "EmailLog_resendId_key" ON "EmailLog"("resendId");
