/*
  Warnings:

  - Added the required column `name` to the `feedback` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `implementation_constraint` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `input` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `output` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "loss" DROP CONSTRAINT "loss_projectId_fkey";

-- DropForeignKey
ALTER TABLE "sub_hazard" DROP CONSTRAINT "sub_hazard_hazardId_fkey";

-- DropForeignKey
ALTER TABLE "sub_safety_constraint" DROP CONSTRAINT "sub_safety_constraint_subHazardId_fkey";

-- DropForeignKey
ALTER TABLE "system_constraint" DROP CONSTRAINT "system_constraint_hazardId_fkey";

-- AlterTable
ALTER TABLE "feedback" ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "implementation_constraint" ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "input" ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "output" ADD COLUMN     "name" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "loss" ADD CONSTRAINT "loss_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_hazard" ADD CONSTRAINT "sub_hazard_hazardId_fkey" FOREIGN KEY ("hazardId") REFERENCES "hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_constraint" ADD CONSTRAINT "system_constraint_hazardId_fkey" FOREIGN KEY ("hazardId") REFERENCES "hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_safety_constraint" ADD CONSTRAINT "sub_safety_constraint_subHazardId_fkey" FOREIGN KEY ("subHazardId") REFERENCES "sub_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
