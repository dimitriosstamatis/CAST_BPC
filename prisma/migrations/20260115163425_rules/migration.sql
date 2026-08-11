-- CreateEnum
CREATE TYPE "ContextRuleType" AS ENUM ('SAFE', 'HAZARDOUS');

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
