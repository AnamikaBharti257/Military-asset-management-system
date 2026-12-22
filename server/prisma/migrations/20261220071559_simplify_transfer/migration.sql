
ALTER TABLE "Transfer" DROP CONSTRAINT "Transfer_receivedById_fkey";

-- AlterTable
ALTER TABLE "Transfer" DROP COLUMN "receivedAt",
DROP COLUMN "receivedById",
DROP COLUMN "status";
