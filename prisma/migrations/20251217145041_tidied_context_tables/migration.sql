/*
  Warnings:

  - You are about to drop the column `created_at` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `modelVariableId` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `safeContextId` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `ucaId` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `value` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the `safe_context` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[componentId]` on the table `process_model` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `unsafeControlActionId` to the `context_condition` table without a default value. This is not possible if the table is not empty.
  - Made the column `projectId` on table `context_condition` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_modelVariableId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_projectId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_safeContextId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_ucaId_fkey";

-- DropForeignKey
ALTER TABLE "safe_context" DROP CONSTRAINT "safe_context_controlActionId_fkey";

-- DropForeignKey
ALTER TABLE "safe_context" DROP CONSTRAINT "safe_context_projectId_fkey";

-- AlterTable
ALTER TABLE "context_condition" DROP COLUMN "created_at",
DROP COLUMN "modelVariableId",
DROP COLUMN "safeContextId",
DROP COLUMN "ucaId",
DROP COLUMN "updated_at",
DROP COLUMN "value",
ADD COLUMN     "modelVariableIds" INTEGER[],
ADD COLUMN     "unsafeControlActionId" INTEGER NOT NULL,
ALTER COLUMN "projectId" SET NOT NULL;

-- AlterTable
ALTER TABLE "model_variable" ADD COLUMN     "contextConditionId" INTEGER;

-- DropTable
DROP TABLE "safe_context";

-- CreateIndex
CREATE UNIQUE INDEX "process_model_componentId_key" ON "process_model"("componentId");

-- AddForeignKey
ALTER TABLE "model_variable" ADD CONSTRAINT "model_variable_contextConditionId_fkey" FOREIGN KEY ("contextConditionId") REFERENCES "context_condition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_unsafeControlActionId_fkey" FOREIGN KEY ("unsafeControlActionId") REFERENCES "unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
