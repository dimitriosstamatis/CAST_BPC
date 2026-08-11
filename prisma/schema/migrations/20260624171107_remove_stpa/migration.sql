/*
  Warnings:

  - You are about to drop the `_CausalFactorToSystemComponent` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_HazardLoss` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_ResponsibilitySubSystemConstraints` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_ResponsibilitySystemConstraints` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_SubHazardLoss` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_UCAHazards` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_UCASubHazards` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `causal_factor` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `context_condition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `context_rule` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `context_rule_condition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `control_action` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `control_algorithm` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `control_structure` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `controller_constraint` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `feedback` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `hazard` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `implementation_constraint` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `input` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `loss` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `loss_scenario` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `model_variable` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `output` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `process_model` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `responsibility` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `safe_context` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sub_hazard` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sub_safety_constraint` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `system_component` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `system_constraint` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `unsafe_control_action` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_CausalFactorToSystemComponent" DROP CONSTRAINT "_CausalFactorToSystemComponent_A_fkey";

-- DropForeignKey
ALTER TABLE "_CausalFactorToSystemComponent" DROP CONSTRAINT "_CausalFactorToSystemComponent_B_fkey";

-- DropForeignKey
ALTER TABLE "_HazardLoss" DROP CONSTRAINT "_HazardLoss_A_fkey";

-- DropForeignKey
ALTER TABLE "_HazardLoss" DROP CONSTRAINT "_HazardLoss_B_fkey";

-- DropForeignKey
ALTER TABLE "_ResponsibilitySubSystemConstraints" DROP CONSTRAINT "_ResponsibilitySubSystemConstraints_A_fkey";

-- DropForeignKey
ALTER TABLE "_ResponsibilitySubSystemConstraints" DROP CONSTRAINT "_ResponsibilitySubSystemConstraints_B_fkey";

-- DropForeignKey
ALTER TABLE "_ResponsibilitySystemConstraints" DROP CONSTRAINT "_ResponsibilitySystemConstraints_A_fkey";

-- DropForeignKey
ALTER TABLE "_ResponsibilitySystemConstraints" DROP CONSTRAINT "_ResponsibilitySystemConstraints_B_fkey";

-- DropForeignKey
ALTER TABLE "_SubHazardLoss" DROP CONSTRAINT "_SubHazardLoss_A_fkey";

-- DropForeignKey
ALTER TABLE "_SubHazardLoss" DROP CONSTRAINT "_SubHazardLoss_B_fkey";

-- DropForeignKey
ALTER TABLE "_UCAHazards" DROP CONSTRAINT "_UCAHazards_A_fkey";

-- DropForeignKey
ALTER TABLE "_UCAHazards" DROP CONSTRAINT "_UCAHazards_B_fkey";

-- DropForeignKey
ALTER TABLE "_UCASubHazards" DROP CONSTRAINT "_UCASubHazards_A_fkey";

-- DropForeignKey
ALTER TABLE "_UCASubHazards" DROP CONSTRAINT "_UCASubHazards_B_fkey";

-- DropForeignKey
ALTER TABLE "causal_factor" DROP CONSTRAINT "causal_factor_controlActionId_fkey";

-- DropForeignKey
ALTER TABLE "causal_factor" DROP CONSTRAINT "causal_factor_feedbackId_fkey";

-- DropForeignKey
ALTER TABLE "causal_factor" DROP CONSTRAINT "causal_factor_inputId_fkey";

-- DropForeignKey
ALTER TABLE "causal_factor" DROP CONSTRAINT "causal_factor_lossScenarioId_fkey";

-- DropForeignKey
ALTER TABLE "causal_factor" DROP CONSTRAINT "causal_factor_outputId_fkey";

-- DropForeignKey
ALTER TABLE "causal_factor" DROP CONSTRAINT "causal_factor_projectId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_modelVariableId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_projectId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_safeContextId_fkey";

-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_unsafeControlActionId_fkey";

-- DropForeignKey
ALTER TABLE "context_rule" DROP CONSTRAINT "context_rule_controlActionId_fkey";

-- DropForeignKey
ALTER TABLE "context_rule" DROP CONSTRAINT "context_rule_projectId_fkey";

-- DropForeignKey
ALTER TABLE "context_rule" DROP CONSTRAINT "context_rule_safeContextId_fkey";

-- DropForeignKey
ALTER TABLE "context_rule" DROP CONSTRAINT "context_rule_unsafeControlActionId_fkey";

-- DropForeignKey
ALTER TABLE "context_rule_condition" DROP CONSTRAINT "context_rule_condition_contextRuleId_fkey";

-- DropForeignKey
ALTER TABLE "context_rule_condition" DROP CONSTRAINT "context_rule_condition_modelVariableId_fkey";

-- DropForeignKey
ALTER TABLE "context_rule_condition" DROP CONSTRAINT "context_rule_condition_projectId_fkey";

-- DropForeignKey
ALTER TABLE "control_action" DROP CONSTRAINT "control_action_controlAlgorithmId_fkey";

-- DropForeignKey
ALTER TABLE "control_action" DROP CONSTRAINT "control_action_projectId_fkey";

-- DropForeignKey
ALTER TABLE "control_action" DROP CONSTRAINT "control_action_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "control_action" DROP CONSTRAINT "control_action_targetId_fkey";

-- DropForeignKey
ALTER TABLE "control_algorithm" DROP CONSTRAINT "control_algorithm_componentId_fkey";

-- DropForeignKey
ALTER TABLE "control_algorithm" DROP CONSTRAINT "control_algorithm_projectId_fkey";

-- DropForeignKey
ALTER TABLE "control_structure" DROP CONSTRAINT "control_structure_project_id_fkey";

-- DropForeignKey
ALTER TABLE "controller_constraint" DROP CONSTRAINT "controller_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "controller_constraint" DROP CONSTRAINT "controller_constraint_ucaId_fkey";

-- DropForeignKey
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_projectId_fkey";

-- DropForeignKey
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_targetId_fkey";

-- DropForeignKey
ALTER TABLE "hazard" DROP CONSTRAINT "hazard_projectId_fkey";

-- DropForeignKey
ALTER TABLE "implementation_constraint" DROP CONSTRAINT "implementation_constraint_causalFactorId_fkey";

-- DropForeignKey
ALTER TABLE "implementation_constraint" DROP CONSTRAINT "implementation_constraint_lossScenarioId_fkey";

-- DropForeignKey
ALTER TABLE "implementation_constraint" DROP CONSTRAINT "implementation_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "input" DROP CONSTRAINT "input_projectId_fkey";

-- DropForeignKey
ALTER TABLE "input" DROP CONSTRAINT "input_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "input" DROP CONSTRAINT "input_targetId_fkey";

-- DropForeignKey
ALTER TABLE "loss" DROP CONSTRAINT "loss_projectId_fkey";

-- DropForeignKey
ALTER TABLE "loss_scenario" DROP CONSTRAINT "loss_scenario_projectId_fkey";

-- DropForeignKey
ALTER TABLE "loss_scenario" DROP CONSTRAINT "loss_scenario_ucaId_fkey";

-- DropForeignKey
ALTER TABLE "model_variable" DROP CONSTRAINT "model_variable_processModelId_fkey";

-- DropForeignKey
ALTER TABLE "model_variable" DROP CONSTRAINT "model_variable_projectId_fkey";

-- DropForeignKey
ALTER TABLE "output" DROP CONSTRAINT "output_projectId_fkey";

-- DropForeignKey
ALTER TABLE "output" DROP CONSTRAINT "output_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "output" DROP CONSTRAINT "output_targetId_fkey";

-- DropForeignKey
ALTER TABLE "process_model" DROP CONSTRAINT "process_model_componentId_fkey";

-- DropForeignKey
ALTER TABLE "process_model" DROP CONSTRAINT "process_model_projectId_fkey";

-- DropForeignKey
ALTER TABLE "responsibility" DROP CONSTRAINT "responsibility_componentId_fkey";

-- DropForeignKey
ALTER TABLE "responsibility" DROP CONSTRAINT "responsibility_projectId_fkey";

-- DropForeignKey
ALTER TABLE "safe_context" DROP CONSTRAINT "safe_context_controlActionId_fkey";

-- DropForeignKey
ALTER TABLE "safe_context" DROP CONSTRAINT "safe_context_projectId_fkey";

-- DropForeignKey
ALTER TABLE "sub_hazard" DROP CONSTRAINT "sub_hazard_hazardId_fkey";

-- DropForeignKey
ALTER TABLE "sub_hazard" DROP CONSTRAINT "sub_hazard_projectId_fkey";

-- DropForeignKey
ALTER TABLE "sub_safety_constraint" DROP CONSTRAINT "sub_safety_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "sub_safety_constraint" DROP CONSTRAINT "sub_safety_constraint_subHazardId_fkey";

-- DropForeignKey
ALTER TABLE "system_component" DROP CONSTRAINT "system_component_projectId_fkey";

-- DropForeignKey
ALTER TABLE "system_constraint" DROP CONSTRAINT "system_constraint_hazardId_fkey";

-- DropForeignKey
ALTER TABLE "system_constraint" DROP CONSTRAINT "system_constraint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "unsafe_control_action" DROP CONSTRAINT "unsafe_control_action_controlActionId_fkey";

-- DropForeignKey
ALTER TABLE "unsafe_control_action" DROP CONSTRAINT "unsafe_control_action_projectId_fkey";

-- DropTable
DROP TABLE "_CausalFactorToSystemComponent";

-- DropTable
DROP TABLE "_HazardLoss";

-- DropTable
DROP TABLE "_ResponsibilitySubSystemConstraints";

-- DropTable
DROP TABLE "_ResponsibilitySystemConstraints";

-- DropTable
DROP TABLE "_SubHazardLoss";

-- DropTable
DROP TABLE "_UCAHazards";

-- DropTable
DROP TABLE "_UCASubHazards";

-- DropTable
DROP TABLE "causal_factor";

-- DropTable
DROP TABLE "context_condition";

-- DropTable
DROP TABLE "context_rule";

-- DropTable
DROP TABLE "context_rule_condition";

-- DropTable
DROP TABLE "control_action";

-- DropTable
DROP TABLE "control_algorithm";

-- DropTable
DROP TABLE "control_structure";

-- DropTable
DROP TABLE "controller_constraint";

-- DropTable
DROP TABLE "feedback";

-- DropTable
DROP TABLE "hazard";

-- DropTable
DROP TABLE "implementation_constraint";

-- DropTable
DROP TABLE "input";

-- DropTable
DROP TABLE "loss";

-- DropTable
DROP TABLE "loss_scenario";

-- DropTable
DROP TABLE "model_variable";

-- DropTable
DROP TABLE "output";

-- DropTable
DROP TABLE "process_model";

-- DropTable
DROP TABLE "responsibility";

-- DropTable
DROP TABLE "safe_context";

-- DropTable
DROP TABLE "sub_hazard";

-- DropTable
DROP TABLE "sub_safety_constraint";

-- DropTable
DROP TABLE "system_component";

-- DropTable
DROP TABLE "system_constraint";

-- DropTable
DROP TABLE "unsafe_control_action";

-- DropEnum
DROP TYPE "CauseType";

-- DropEnum
DROP TYPE "ComponentType";

-- DropEnum
DROP TYPE "ContextRuleType";

-- DropEnum
DROP TYPE "ScenarioClass";

-- DropEnum
DROP TYPE "SpecificCauseCategory";

-- DropEnum
DROP TYPE "UcaCategory";

-- DropEnum
DROP TYPE "VariableType";
