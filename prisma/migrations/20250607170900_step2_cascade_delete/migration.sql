-- DropForeignKey
ALTER TABLE "control_action" DROP CONSTRAINT "control_action_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "control_action" DROP CONSTRAINT "control_action_targetId_fkey";

-- DropForeignKey
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_targetId_fkey";

-- DropForeignKey
ALTER TABLE "input" DROP CONSTRAINT "input_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "input" DROP CONSTRAINT "input_targetId_fkey";

-- DropForeignKey
ALTER TABLE "output" DROP CONSTRAINT "output_sourceId_fkey";

-- DropForeignKey
ALTER TABLE "output" DROP CONSTRAINT "output_targetId_fkey";

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_action" ADD CONSTRAINT "control_action_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "input" ADD CONSTRAINT "input_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "input" ADD CONSTRAINT "input_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "output" ADD CONSTRAINT "output_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "output" ADD CONSTRAINT "output_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "system_component"("id") ON DELETE CASCADE ON UPDATE CASCADE;
