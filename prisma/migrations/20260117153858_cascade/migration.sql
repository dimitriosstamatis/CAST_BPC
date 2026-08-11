-- DropForeignKey
ALTER TABLE "implementation_constraint" DROP CONSTRAINT "implementation_constraint_lossScenarioId_fkey";

-- AddForeignKey
ALTER TABLE "implementation_constraint" ADD CONSTRAINT "implementation_constraint_lossScenarioId_fkey" FOREIGN KEY ("lossScenarioId") REFERENCES "loss_scenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
