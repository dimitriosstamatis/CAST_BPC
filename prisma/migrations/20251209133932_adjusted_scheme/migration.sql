/*
  Warnings:

  - You are about to drop the column `controlActionId` on the `control_algorithm` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "control_algorithm" DROP CONSTRAINT "control_algorithm_controlActionId_fkey";

-- DropIndex
DROP INDEX "control_algorithm_controlActionId_key";

-- AlterTable
ALTER TABLE "control_algorithm" DROP COLUMN "controlActionId";

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_controlAlgorithmId_fkey" FOREIGN KEY ("controlAlgorithmId") REFERENCES "control_algorithm"("id") ON DELETE SET NULL ON UPDATE CASCADE;
