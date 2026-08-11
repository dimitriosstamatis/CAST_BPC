/*
  Warnings:

  - You are about to drop the column `created_at` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `ucaId` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `controlActionId` on the `control_algorithm` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `safe_context` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[frontendId]` on the table `control_action` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[frontendId]` on the table `feedback` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[frontendId]` on the table `input` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[frontendId]` on the table `output` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[componentId]` on the table `process_model` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[frontendId]` on the table `system_component` will be added. If there are existing duplicate values, this will fail.
  - Made the column `projectId` on table `context_condition` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "ContextRuleType" AS ENUM ('SAFE', 'HAZARDOUS');

-- AlterEnum
ALTER TYPE "SpecificCauseCategory" ADD VALUE 'OTHER';

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_modelVariableId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_ucaId_fkey";

-- DropForeignKey
ALTER TABLE "control_algorithm" DROP CONSTRAINT "control_algorithm_controlActionId_fkey";

-- DropForeignKey
ALTER TABLE "implementation_constraint" DROP CONSTRAINT "implementation_constraint_lossScenarioId_fkey";

-- DropIndex
DROP INDEX "control_algorithm_controlActionId_key";

-- AlterTable
ALTER TABLE "context_condition" DROP COLUMN "created_at",
DROP COLUMN "ucaId",
DROP COLUMN "updated_at",
ADD COLUMN     "unsafeControlActionId" INTEGER,
ALTER COLUMN "projectId" SET NOT NULL;

-- AlterTable
ALTER TABLE "control_action" ADD COLUMN     "frontendId" TEXT;

-- AlterTable
ALTER TABLE "control_algorithm" DROP COLUMN "controlActionId";

-- AlterTable
ALTER TABLE "feedback" ADD COLUMN     "frontendId" TEXT;

-- AlterTable
ALTER TABLE "input" ADD COLUMN     "frontendId" TEXT;

-- AlterTable
ALTER TABLE "output" ADD COLUMN     "frontendId" TEXT;

-- AlterTable
ALTER TABLE "safe_context" DROP COLUMN "type";

-- AlterTable
ALTER TABLE "system_component" ADD COLUMN     "frontendId" TEXT;

-- CreateTable
CREATE TABLE "context_rule" (
    "id" SERIAL NOT NULL,
    "ruleType" "ContextRuleType" NOT NULL,
    "ucaType" "UcaCategory",
    "signature" TEXT NOT NULL,
    "controlActionId" INTEGER NOT NULL,
    "unsafeControlActionId" INTEGER,
    "safeContextId" INTEGER,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "context_rule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "context_rule_condition" (
    "id" SERIAL NOT NULL,
    "value" TEXT NOT NULL,
    "modelVariableId" INTEGER NOT NULL,
    "contextRuleId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,

    CONSTRAINT "context_rule_condition_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "context_rule_controlActionId_projectId_signature_key" ON "context_rule"("controlActionId", "projectId", "signature");

-- CreateIndex
CREATE UNIQUE INDEX "control_action_frontendId_key" ON "control_action"("frontendId");

-- CreateIndex
CREATE UNIQUE INDEX "feedback_frontendId_key" ON "feedback"("frontendId");

-- CreateIndex
CREATE UNIQUE INDEX "input_frontendId_key" ON "input"("frontendId");

-- CreateIndex
CREATE UNIQUE INDEX "output_frontendId_key" ON "output"("frontendId");

-- CreateIndex
CREATE UNIQUE INDEX "process_model_componentId_key" ON "process_model"("componentId");

-- CreateIndex
CREATE UNIQUE INDEX "system_component_frontendId_key" ON "system_component"("frontendId");

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_controlAlgorithmId_fkey" FOREIGN KEY ("controlAlgorithmId") REFERENCES "control_algorithm"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_modelVariableId_fkey" FOREIGN KEY ("modelVariableId") REFERENCES "model_variable"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_unsafeControlActionId_fkey" FOREIGN KEY ("unsafeControlActionId") REFERENCES "unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_rule" ADD CONSTRAINT "context_rule_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_rule" ADD CONSTRAINT "context_rule_unsafeControlActionId_fkey" FOREIGN KEY ("unsafeControlActionId") REFERENCES "unsafe_control_action"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_rule" ADD CONSTRAINT "context_rule_safeContextId_fkey" FOREIGN KEY ("safeContextId") REFERENCES "safe_context"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_rule" ADD CONSTRAINT "context_rule_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_rule_condition" ADD CONSTRAINT "context_rule_condition_modelVariableId_fkey" FOREIGN KEY ("modelVariableId") REFERENCES "model_variable"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_rule_condition" ADD CONSTRAINT "context_rule_condition_contextRuleId_fkey" FOREIGN KEY ("contextRuleId") REFERENCES "context_rule"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_rule_condition" ADD CONSTRAINT "context_rule_condition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "implementation_constraint" ADD CONSTRAINT "implementation_constraint_lossScenarioId_fkey" FOREIGN KEY ("lossScenarioId") REFERENCES "loss_scenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
