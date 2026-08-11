-- CreateEnum
CREATE TYPE "GlobalRole" AS ENUM ('SYSTEM_ADMIN', 'DEFAULT');

-- CreateEnum
CREATE TYPE "ProjectRole" AS ENUM ('PROJECT_ADMIN', 'ANALYST', 'GUEST');

-- CreateEnum
CREATE TYPE "ComponentType" AS ENUM ('CONTROLLER', 'ACTUATOR', 'SENSOR', 'CONTROLLED_PROCESS', 'HUMAN', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "VariableType" AS ENUM ('DISCRETE', 'RANGE');

-- CreateEnum
CREATE TYPE "UcaCategory" AS ENUM ('PROVIDED', 'NOT_PROVIDED', 'TEOTL', 'STSOATL');

-- CreateTable
CREATE TABLE "user" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "GlobalRole" NOT NULL DEFAULT 'DEFAULT',
    "refreshToken" TEXT,
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_project" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "role" "ProjectRole" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "system_boundary" TEXT NOT NULL,
    "environment_context" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "system_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "loss" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,

    CONSTRAINT "loss_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hazard" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,

    CONSTRAINT "hazard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_hazard" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,
    "hazardId" INTEGER NOT NULL,

    CONSTRAINT "sub_hazard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_constraint" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,
    "hazardId" INTEGER NOT NULL,

    CONSTRAINT "system_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_safety_constraint" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,
    "subHazardId" INTEGER NOT NULL,

    CONSTRAINT "sub_safety_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_component" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ComponentType" NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,

    CONSTRAINT "system_component_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "control_action" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "control_action_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback" (
    "id" SERIAL NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "input" (
    "id" SERIAL NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "input_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "output" (
    "id" SERIAL NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "output_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "process_model" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "componentId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "process_model_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_variable" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "VariableType" NOT NULL,
    "possible_values" TEXT[],
    "possible_ranges" TEXT[],
    "processModelId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "model_variable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unsafe_control_action" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "UcaCategory" NOT NULL,
    "controlActionId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "unsafe_control_action_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "safe_context" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "UcaCategory" NOT NULL,
    "controlActionId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "safe_context_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "controller_constraint" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "expression" TEXT NOT NULL,
    "description" TEXT,
    "ucaId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "controller_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "context_condition" (
    "id" SERIAL NOT NULL,
    "value" TEXT NOT NULL,
    "modelVariableId" INTEGER NOT NULL,
    "ucaId" INTEGER,
    "safeContextId" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER,

    CONSTRAINT "context_condition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "loss_scenario" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "ucaId" INTEGER NOT NULL,
    "componentId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "loss_scenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "responsibility" (
    "id" SERIAL NOT NULL,
    "description" TEXT,
    "componentId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "responsibility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "implementation_constraint" (
    "id" SERIAL NOT NULL,
    "description" TEXT,
    "lossScenarioId" INTEGER NOT NULL,
    "responsibilityId" INTEGER,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "implementation_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_SubHazardLoss" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_SubHazardLoss_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_HazardLoss" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_HazardLoss_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_UCAHazards" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_UCAHazards_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_UCASubHazards" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_UCASubHazards_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ControllerConstraintHazards" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ControllerConstraintHazards_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "user_project_userId_projectId_key" ON "user_project"("userId", "projectId");

-- CreateIndex
CREATE INDEX "_SubHazardLoss_B_index" ON "_SubHazardLoss"("B");

-- CreateIndex
CREATE INDEX "_HazardLoss_B_index" ON "_HazardLoss"("B");

-- CreateIndex
CREATE INDEX "_UCAHazards_B_index" ON "_UCAHazards"("B");

-- CreateIndex
CREATE INDEX "_UCASubHazards_B_index" ON "_UCASubHazards"("B");

-- CreateIndex
CREATE INDEX "_ControllerConstraintHazards_B_index" ON "_ControllerConstraintHazards"("B");

-- AddForeignKey
ALTER TABLE "user_project" ADD CONSTRAINT "user_project_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_project" ADD CONSTRAINT "user_project_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project" ADD CONSTRAINT "project_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "system"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loss" ADD CONSTRAINT "loss_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hazard" ADD CONSTRAINT "hazard_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_hazard" ADD CONSTRAINT "sub_hazard_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_hazard" ADD CONSTRAINT "sub_hazard_hazardId_fkey" FOREIGN KEY ("hazardId") REFERENCES "hazard"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_constraint" ADD CONSTRAINT "system_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_constraint" ADD CONSTRAINT "system_constraint_hazardId_fkey" FOREIGN KEY ("hazardId") REFERENCES "hazard"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_safety_constraint" ADD CONSTRAINT "sub_safety_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_safety_constraint" ADD CONSTRAINT "sub_safety_constraint_subHazardId_fkey" FOREIGN KEY ("subHazardId") REFERENCES "sub_hazard"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_component" ADD CONSTRAINT "system_component_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "input" ADD CONSTRAINT "input_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "input" ADD CONSTRAINT "input_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "input" ADD CONSTRAINT "input_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "output" ADD CONSTRAINT "output_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "output" ADD CONSTRAINT "output_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "output" ADD CONSTRAINT "output_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_model" ADD CONSTRAINT "process_model_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_model" ADD CONSTRAINT "process_model_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_variable" ADD CONSTRAINT "model_variable_processModelId_fkey" FOREIGN KEY ("processModelId") REFERENCES "process_model"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_variable" ADD CONSTRAINT "model_variable_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unsafe_control_action" ADD CONSTRAINT "unsafe_control_action_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unsafe_control_action" ADD CONSTRAINT "unsafe_control_action_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "safe_context" ADD CONSTRAINT "safe_context_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "safe_context" ADD CONSTRAINT "safe_context_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "controller_constraint" ADD CONSTRAINT "controller_constraint_ucaId_fkey" FOREIGN KEY ("ucaId") REFERENCES "unsafe_control_action"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "controller_constraint" ADD CONSTRAINT "controller_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_modelVariableId_fkey" FOREIGN KEY ("modelVariableId") REFERENCES "model_variable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_ucaId_fkey" FOREIGN KEY ("ucaId") REFERENCES "unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_safeContextId_fkey" FOREIGN KEY ("safeContextId") REFERENCES "safe_context"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loss_scenario" ADD CONSTRAINT "loss_scenario_ucaId_fkey" FOREIGN KEY ("ucaId") REFERENCES "unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loss_scenario" ADD CONSTRAINT "loss_scenario_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "system_component"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loss_scenario" ADD CONSTRAINT "loss_scenario_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "responsibility" ADD CONSTRAINT "responsibility_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "responsibility" ADD CONSTRAINT "responsibility_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "implementation_constraint" ADD CONSTRAINT "implementation_constraint_lossScenarioId_fkey" FOREIGN KEY ("lossScenarioId") REFERENCES "loss_scenario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "implementation_constraint" ADD CONSTRAINT "implementation_constraint_responsibilityId_fkey" FOREIGN KEY ("responsibilityId") REFERENCES "responsibility"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "implementation_constraint" ADD CONSTRAINT "implementation_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SubHazardLoss" ADD CONSTRAINT "_SubHazardLoss_A_fkey" FOREIGN KEY ("A") REFERENCES "loss"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SubHazardLoss" ADD CONSTRAINT "_SubHazardLoss_B_fkey" FOREIGN KEY ("B") REFERENCES "sub_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_HazardLoss" ADD CONSTRAINT "_HazardLoss_A_fkey" FOREIGN KEY ("A") REFERENCES "hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_HazardLoss" ADD CONSTRAINT "_HazardLoss_B_fkey" FOREIGN KEY ("B") REFERENCES "loss"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UCAHazards" ADD CONSTRAINT "_UCAHazards_A_fkey" FOREIGN KEY ("A") REFERENCES "hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UCAHazards" ADD CONSTRAINT "_UCAHazards_B_fkey" FOREIGN KEY ("B") REFERENCES "unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UCASubHazards" ADD CONSTRAINT "_UCASubHazards_A_fkey" FOREIGN KEY ("A") REFERENCES "sub_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UCASubHazards" ADD CONSTRAINT "_UCASubHazards_B_fkey" FOREIGN KEY ("B") REFERENCES "unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ControllerConstraintHazards" ADD CONSTRAINT "_ControllerConstraintHazards_A_fkey" FOREIGN KEY ("A") REFERENCES "controller_constraint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ControllerConstraintHazards" ADD CONSTRAINT "_ControllerConstraintHazards_B_fkey" FOREIGN KEY ("B") REFERENCES "hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
