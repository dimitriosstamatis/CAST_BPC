/*
  Warnings:

  - You are about to drop the column `expression` on the `controller_constraint` table. All the data in the column will be lost.
  - You are about to drop the column `componentId` on the `loss_scenario` table. All the data in the column will be lost.
  - Added the required column `causalFactorId` to the `implementation_constraint` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ScenarioClass" AS ENUM ('CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4');

-- CreateEnum
CREATE TYPE "CauseType" AS ENUM ('FAILURE', 'NON_FAILURE');

-- CreateEnum
CREATE TYPE "SpecificCauseCategory" AS ENUM ('FLAWED_ALGORITHM', 'WRONG_PROCESS_MODEL', 'SENSOR_FAILURE', 'ACTUATOR_FAILURE', 'COMMUNICATION_ISSUE', 'DELAYED_FEEDBACK', 'MISSING_INFO', 'INTERPRETATION_ISSUE', 'COMPONENT_FAILURE', 'ENVIRONMENTAL_DISTURBANCE');

-- AlterEnum
ALTER TYPE "ComponentType" ADD VALUE 'ENVIRONMENTAL_DISTURBANCE';

-- DropForeignKey
ALTER TABLE "loss_scenario" DROP CONSTRAINT "loss_scenario_componentId_fkey";

-- AlterTable
ALTER TABLE "control_action" ADD COLUMN     "controlAlgorithmId" INTEGER;

-- AlterTable
ALTER TABLE "controller_constraint" DROP COLUMN "expression";

-- AlterTable
ALTER TABLE "implementation_constraint" ADD COLUMN     "causalFactorId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "loss_scenario" DROP COLUMN "componentId",
ADD COLUMN     "highLevelSolution" TEXT,
ADD COLUMN     "scenarioClass" "ScenarioClass";

-- CreateTable
CREATE TABLE "control_algorithm" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "controlActionId" INTEGER NOT NULL,
    "componentId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "control_algorithm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "causal_factor" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "lossScenarioId" INTEGER NOT NULL,
    "causeCategory" "CauseType",
    "specificType" "SpecificCauseCategory",
    "controlActionId" INTEGER,
    "feedbackId" INTEGER,
    "inputId" INTEGER,
    "outputId" INTEGER,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "causal_factor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CausalFactorToSystemComponent" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CausalFactorToSystemComponent_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "control_algorithm_controlActionId_key" ON "control_algorithm"("controlActionId");

-- CreateIndex
CREATE INDEX "_CausalFactorToSystemComponent_B_index" ON "_CausalFactorToSystemComponent"("B");

-- AddForeignKey
ALTER TABLE "control_algorithm" ADD CONSTRAINT "control_algorithm_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "control_action"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_algorithm" ADD CONSTRAINT "control_algorithm_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_algorithm" ADD CONSTRAINT "control_algorithm_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "causal_factor" ADD CONSTRAINT "causal_factor_lossScenarioId_fkey" FOREIGN KEY ("lossScenarioId") REFERENCES "loss_scenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "causal_factor" ADD CONSTRAINT "causal_factor_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "control_action"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "causal_factor" ADD CONSTRAINT "causal_factor_feedbackId_fkey" FOREIGN KEY ("feedbackId") REFERENCES "feedback"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "causal_factor" ADD CONSTRAINT "causal_factor_inputId_fkey" FOREIGN KEY ("inputId") REFERENCES "input"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "causal_factor" ADD CONSTRAINT "causal_factor_outputId_fkey" FOREIGN KEY ("outputId") REFERENCES "output"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "causal_factor" ADD CONSTRAINT "causal_factor_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "implementation_constraint" ADD CONSTRAINT "implementation_constraint_causalFactorId_fkey" FOREIGN KEY ("causalFactorId") REFERENCES "causal_factor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CausalFactorToSystemComponent" ADD CONSTRAINT "_CausalFactorToSystemComponent_A_fkey" FOREIGN KEY ("A") REFERENCES "causal_factor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CausalFactorToSystemComponent" ADD CONSTRAINT "_CausalFactorToSystemComponent_B_fkey" FOREIGN KEY ("B") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;
