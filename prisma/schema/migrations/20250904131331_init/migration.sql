-- CreateEnum
CREATE TYPE "public"."GlobalRole" AS ENUM ('SYSTEM_ADMIN', 'DEFAULT');

-- CreateEnum
CREATE TYPE "public"."ProjectRole" AS ENUM ('PROJECT_ADMIN', 'ANALYST', 'GUEST');

-- CreateEnum
CREATE TYPE "public"."ComponentType" AS ENUM ('CONTROLLER', 'ACTUATOR', 'SENSOR', 'CONTROLLED_PROCESS', 'HUMAN', 'EXTERNAL', 'ENVIRONMENTAL_DISTURBANCE');

-- CreateEnum
CREATE TYPE "public"."VariableType" AS ENUM ('DISCRETE', 'RANGE');

-- CreateEnum
CREATE TYPE "public"."UcaCategory" AS ENUM ('PROVIDED', 'NOT_PROVIDED', 'TEOTL', 'STSOATL');

-- CreateEnum
CREATE TYPE "public"."ScenarioClass" AS ENUM ('CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4');

-- CreateEnum
CREATE TYPE "public"."CauseType" AS ENUM ('FAILURE', 'NON_FAILURE');

-- CreateEnum
CREATE TYPE "public"."SpecificCauseCategory" AS ENUM ('FLAWED_ALGORITHM', 'WRONG_PROCESS_MODEL', 'SENSOR_FAILURE', 'ACTUATOR_FAILURE', 'WRONG_CONTROL_ACTION', 'WRONG_FEEDBACK', 'MISSING_INFO', 'WRONG_INPUT', 'COMPONENT_FAILURE', 'ENVIRONMENTAL_DISTURBANCE');

-- CreateTable
CREATE TABLE "public"."user" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "public"."GlobalRole" NOT NULL DEFAULT 'DEFAULT',
    "refreshToken" TEXT,
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."user_project" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "role" "public"."ProjectRole" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."system" (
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
CREATE TABLE "public"."project" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "system_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."loss" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,

    CONSTRAINT "loss_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."hazard" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,

    CONSTRAINT "hazard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."sub_hazard" (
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
CREATE TABLE "public"."system_constraint" (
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
CREATE TABLE "public"."sub_safety_constraint" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,
    "subHazardId" INTEGER NOT NULL,

    CONSTRAINT "sub_safety_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."control_structure" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "project_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "control_structure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."system_component" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "componentType" "public"."ComponentType" NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "projectId" INTEGER NOT NULL,

    CONSTRAINT "system_component_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."control_action" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "controlAlgorithmId" INTEGER,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "control_action_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."feedback" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."input" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "input_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."output" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sourceId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "output_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."process_model" (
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
CREATE TABLE "public"."model_variable" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "public"."VariableType" NOT NULL,
    "possible_values" TEXT[],
    "possible_ranges" TEXT[],
    "processModelId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "model_variable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."responsibility" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "componentId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "responsibility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."control_algorithm" (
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
CREATE TABLE "public"."unsafe_control_action" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "public"."UcaCategory" NOT NULL,
    "controlActionId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "unsafe_control_action_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."safe_context" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "public"."UcaCategory" NOT NULL,
    "controlActionId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "safe_context_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."controller_constraint" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "ucaId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "controller_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."context_condition" (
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
CREATE TABLE "public"."loss_scenario" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "ucaId" INTEGER NOT NULL,
    "scenarioClass" "public"."ScenarioClass",
    "highLevelSolution" TEXT,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "loss_scenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."causal_factor" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "lossScenarioId" INTEGER NOT NULL,
    "causeCategory" "public"."CauseType",
    "specificType" "public"."SpecificCauseCategory",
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
CREATE TABLE "public"."implementation_constraint" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "lossScenarioId" INTEGER NOT NULL,
    "causalFactorId" INTEGER,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "implementation_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."_SubHazardLoss" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_SubHazardLoss_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_HazardLoss" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_HazardLoss_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_UCAHazards" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_UCAHazards_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_UCASubHazards" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_UCASubHazards_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_ResponsibilitySystemConstraints" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ResponsibilitySystemConstraints_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_ResponsibilitySubSystemConstraints" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ResponsibilitySubSystemConstraints_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_CausalFactorToSystemComponent" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CausalFactorToSystemComponent_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "public"."user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "user_project_userId_projectId_key" ON "public"."user_project"("userId", "projectId");

-- CreateIndex
CREATE UNIQUE INDEX "control_structure_project_id_key" ON "public"."control_structure"("project_id");

-- CreateIndex
CREATE UNIQUE INDEX "control_algorithm_controlActionId_key" ON "public"."control_algorithm"("controlActionId");

-- CreateIndex
CREATE INDEX "_SubHazardLoss_B_index" ON "public"."_SubHazardLoss"("B");

-- CreateIndex
CREATE INDEX "_HazardLoss_B_index" ON "public"."_HazardLoss"("B");

-- CreateIndex
CREATE INDEX "_UCAHazards_B_index" ON "public"."_UCAHazards"("B");

-- CreateIndex
CREATE INDEX "_UCASubHazards_B_index" ON "public"."_UCASubHazards"("B");

-- CreateIndex
CREATE INDEX "_ResponsibilitySystemConstraints_B_index" ON "public"."_ResponsibilitySystemConstraints"("B");

-- CreateIndex
CREATE INDEX "_ResponsibilitySubSystemConstraints_B_index" ON "public"."_ResponsibilitySubSystemConstraints"("B");

-- CreateIndex
CREATE INDEX "_CausalFactorToSystemComponent_B_index" ON "public"."_CausalFactorToSystemComponent"("B");

-- AddForeignKey
ALTER TABLE "public"."user_project" ADD CONSTRAINT "user_project_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_project" ADD CONSTRAINT "user_project_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project" ADD CONSTRAINT "project_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "public"."system"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."loss" ADD CONSTRAINT "loss_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."hazard" ADD CONSTRAINT "hazard_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sub_hazard" ADD CONSTRAINT "sub_hazard_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sub_hazard" ADD CONSTRAINT "sub_hazard_hazardId_fkey" FOREIGN KEY ("hazardId") REFERENCES "public"."hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."system_constraint" ADD CONSTRAINT "system_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."system_constraint" ADD CONSTRAINT "system_constraint_hazardId_fkey" FOREIGN KEY ("hazardId") REFERENCES "public"."hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sub_safety_constraint" ADD CONSTRAINT "sub_safety_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sub_safety_constraint" ADD CONSTRAINT "sub_safety_constraint_subHazardId_fkey" FOREIGN KEY ("subHazardId") REFERENCES "public"."sub_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."control_structure" ADD CONSTRAINT "control_structure_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."system_component" ADD CONSTRAINT "system_component_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."control_action" ADD CONSTRAINT "control_action_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."control_action" ADD CONSTRAINT "control_action_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."control_action" ADD CONSTRAINT "control_action_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."feedback" ADD CONSTRAINT "feedback_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."feedback" ADD CONSTRAINT "feedback_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."feedback" ADD CONSTRAINT "feedback_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."input" ADD CONSTRAINT "input_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."input" ADD CONSTRAINT "input_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."input" ADD CONSTRAINT "input_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."output" ADD CONSTRAINT "output_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."output" ADD CONSTRAINT "output_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."output" ADD CONSTRAINT "output_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."process_model" ADD CONSTRAINT "process_model_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."process_model" ADD CONSTRAINT "process_model_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."model_variable" ADD CONSTRAINT "model_variable_processModelId_fkey" FOREIGN KEY ("processModelId") REFERENCES "public"."process_model"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."model_variable" ADD CONSTRAINT "model_variable_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."responsibility" ADD CONSTRAINT "responsibility_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."responsibility" ADD CONSTRAINT "responsibility_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."control_algorithm" ADD CONSTRAINT "control_algorithm_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "public"."control_action"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."control_algorithm" ADD CONSTRAINT "control_algorithm_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."control_algorithm" ADD CONSTRAINT "control_algorithm_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."unsafe_control_action" ADD CONSTRAINT "unsafe_control_action_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "public"."control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."unsafe_control_action" ADD CONSTRAINT "unsafe_control_action_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."safe_context" ADD CONSTRAINT "safe_context_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "public"."control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."safe_context" ADD CONSTRAINT "safe_context_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."controller_constraint" ADD CONSTRAINT "controller_constraint_ucaId_fkey" FOREIGN KEY ("ucaId") REFERENCES "public"."unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."controller_constraint" ADD CONSTRAINT "controller_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."context_condition" ADD CONSTRAINT "context_condition_modelVariableId_fkey" FOREIGN KEY ("modelVariableId") REFERENCES "public"."model_variable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."context_condition" ADD CONSTRAINT "context_condition_ucaId_fkey" FOREIGN KEY ("ucaId") REFERENCES "public"."unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."context_condition" ADD CONSTRAINT "context_condition_safeContextId_fkey" FOREIGN KEY ("safeContextId") REFERENCES "public"."safe_context"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."context_condition" ADD CONSTRAINT "context_condition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."loss_scenario" ADD CONSTRAINT "loss_scenario_ucaId_fkey" FOREIGN KEY ("ucaId") REFERENCES "public"."unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."loss_scenario" ADD CONSTRAINT "loss_scenario_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."causal_factor" ADD CONSTRAINT "causal_factor_lossScenarioId_fkey" FOREIGN KEY ("lossScenarioId") REFERENCES "public"."loss_scenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."causal_factor" ADD CONSTRAINT "causal_factor_controlActionId_fkey" FOREIGN KEY ("controlActionId") REFERENCES "public"."control_action"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."causal_factor" ADD CONSTRAINT "causal_factor_feedbackId_fkey" FOREIGN KEY ("feedbackId") REFERENCES "public"."feedback"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."causal_factor" ADD CONSTRAINT "causal_factor_inputId_fkey" FOREIGN KEY ("inputId") REFERENCES "public"."input"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."causal_factor" ADD CONSTRAINT "causal_factor_outputId_fkey" FOREIGN KEY ("outputId") REFERENCES "public"."output"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."causal_factor" ADD CONSTRAINT "causal_factor_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."implementation_constraint" ADD CONSTRAINT "implementation_constraint_lossScenarioId_fkey" FOREIGN KEY ("lossScenarioId") REFERENCES "public"."loss_scenario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."implementation_constraint" ADD CONSTRAINT "implementation_constraint_causalFactorId_fkey" FOREIGN KEY ("causalFactorId") REFERENCES "public"."causal_factor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."implementation_constraint" ADD CONSTRAINT "implementation_constraint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_SubHazardLoss" ADD CONSTRAINT "_SubHazardLoss_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."loss"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_SubHazardLoss" ADD CONSTRAINT "_SubHazardLoss_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."sub_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_HazardLoss" ADD CONSTRAINT "_HazardLoss_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_HazardLoss" ADD CONSTRAINT "_HazardLoss_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."loss"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_UCAHazards" ADD CONSTRAINT "_UCAHazards_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_UCAHazards" ADD CONSTRAINT "_UCAHazards_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_UCASubHazards" ADD CONSTRAINT "_UCASubHazards_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."sub_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_UCASubHazards" ADD CONSTRAINT "_UCASubHazards_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ResponsibilitySystemConstraints" ADD CONSTRAINT "_ResponsibilitySystemConstraints_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."responsibility"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ResponsibilitySystemConstraints" ADD CONSTRAINT "_ResponsibilitySystemConstraints_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."system_constraint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ResponsibilitySubSystemConstraints" ADD CONSTRAINT "_ResponsibilitySubSystemConstraints_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."responsibility"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ResponsibilitySubSystemConstraints" ADD CONSTRAINT "_ResponsibilitySubSystemConstraints_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."sub_safety_constraint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_CausalFactorToSystemComponent" ADD CONSTRAINT "_CausalFactorToSystemComponent_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."causal_factor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_CausalFactorToSystemComponent" ADD CONSTRAINT "_CausalFactorToSystemComponent_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;
