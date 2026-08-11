/*
  Warnings:

  - You are about to drop the column `responsibilityId` on the `implementation_constraint` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "implementation_constraint" DROP CONSTRAINT "implementation_constraint_responsibilityId_fkey";

-- AlterTable
ALTER TABLE "implementation_constraint" DROP COLUMN "responsibilityId";

-- AlterTable
ALTER TABLE "sub_safety_constraint" ADD COLUMN     "responsibilityId" INTEGER;

-- AlterTable
ALTER TABLE "system_constraint" ADD COLUMN     "responsibilityId" INTEGER;

-- AddForeignKey
ALTER TABLE "system_constraint" ADD CONSTRAINT "system_constraint_responsibilityId_fkey" FOREIGN KEY ("responsibilityId") REFERENCES "responsibility"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_safety_constraint" ADD CONSTRAINT "sub_safety_constraint_responsibilityId_fkey" FOREIGN KEY ("responsibilityId") REFERENCES "responsibility"("id") ON DELETE SET NULL ON UPDATE CASCADE;
