-- AlterTable
ALTER TABLE "cast_hazard" ADD COLUMN     "parent_id" INTEGER;

-- AddForeignKey
ALTER TABLE "cast_hazard" ADD CONSTRAINT "cast_hazard_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "cast_hazard"("id") ON DELETE SET NULL ON UPDATE CASCADE;
