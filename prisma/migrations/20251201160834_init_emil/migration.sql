/*
  Warnings:

  - You are about to drop the column `created_by` on the `system` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "system" DROP CONSTRAINT "system_created_by_fkey";

-- AlterTable
ALTER TABLE "system" DROP COLUMN "created_by";
