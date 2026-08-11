/*
  Warnings:

  - Added the required column `name` to the `responsibility` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_projectId_fkey";

-- DropForeignKey
ALTER TABLE "control_action" DROP CONSTRAINT "control_action_projectId_fkey";

-- DropForeignKey
ALTER TABLE "controller_constraint" DROP CONSTRAINT "controller_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_projectId_fkey";

-- DropForeignKey
ALTER TABLE "hazard" DROP CONSTRAINT "hazard_projectId_fkey";

-- DropForeignKey
ALTER TABLE "implementation_constraint" DROP CONSTRAINT "implementation_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "input" DROP CONSTRAINT "input_projectId_fkey";

-- DropForeignKey
ALTER TABLE "loss_scenario" DROP CONSTRAINT "loss_scenario_componentId_fkey";

-- DropForeignKey
ALTER TABLE "loss_scenario" DROP CONSTRAINT "loss_scenario_projectId_fkey";

-- DropForeignKey
ALTER TABLE "model_variable" DROP CONSTRAINT "model_variable_projectId_fkey";

-- DropForeignKey
ALTER TABLE "output" DROP CONSTRAINT "output_projectId_fkey";

-- DropForeignKey
ALTER TABLE "project" DROP CONSTRAINT "project_system_id_fkey";

-- DropForeignKey
ALTER TABLE "responsibility" DROP CONSTRAINT "responsibility_projectId_fkey";

-- DropForeignKey
ALTER TABLE "safe_context" DROP CONSTRAINT "safe_context_projectId_fkey";

-- DropForeignKey
ALTER TABLE "sub_hazard" DROP CONSTRAINT "sub_hazard_projectId_fkey";

-- DropForeignKey
ALTER TABLE "sub_safety_constraint" DROP CONSTRAINT "sub_safety_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "system_constraint" DROP CONSTRAINT "system_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "unsafe_control_action" DROP CONSTRAINT "unsafe_control_action_projectId_fkey";

-- AlterTable
ALTER TABLE "loss_scenario" ALTER COLUMN "componentId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "responsibility" ADD COLUMN     "name" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "project" ADD CONSTRAINT "project_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "system"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hazard" ADD CONSTRAINT "hazard_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_hazard" ADD CONSTRAINT "sub_hazard_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_constraint" ADD CONSTRAINT "system_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_safety_constraint" ADD CONSTRAINT "sub_safety_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "input" ADD CONSTRAINT "input_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "output" ADD CONSTRAINT "output_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_variable" ADD CONSTRAINT "model_variable_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "responsibility" ADD CONSTRAINT "responsibility_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unsafe_control_action" ADD CONSTRAINT "unsafe_control_action_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "safe_context" ADD CONSTRAINT "safe_context_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "controller_constraint" ADD CONSTRAINT "controller_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loss_scenario" ADD CONSTRAINT "loss_scenario_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "system_component"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loss_scenario" ADD CONSTRAINT "loss_scenario_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "implementation_constraint" ADD CONSTRAINT "implementation_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
