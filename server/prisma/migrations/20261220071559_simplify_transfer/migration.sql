/*
  Warnings:

  - You are about to drop the column `receivedAt` on the `Transfer` table. All the data in the column will be lost.
  - You are about to drop the column `receivedById` on the `Transfer` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Transfer` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Transfer" DROP CONSTRAINT "Transfer_receivedById_fkey";

-- AlterTable
ALTER TABLE "Transfer" DROP COLUMN "receivedAt",
DROP COLUMN "receivedById",
DROP COLUMN "status";
