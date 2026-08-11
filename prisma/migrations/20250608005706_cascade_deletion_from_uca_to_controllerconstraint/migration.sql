-- DropForeignKey
ALTER TABLE "controller_constraint" DROP CONSTRAINT "controller_constraint_ucaId_fkey";

-- AddForeignKey
ALTER TABLE "controller_constraint" ADD CONSTRAINT "controller_constraint_ucaId_fkey" FOREIGN KEY ("ucaId") REFERENCES "unsafe_control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;
