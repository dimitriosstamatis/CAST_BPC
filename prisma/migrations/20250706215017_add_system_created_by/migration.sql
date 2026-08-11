/*
  Warnings:

  - Added the required column `created_by` to the `system` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "system" ADD COLUMN     "created_by" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "system" ADD CONSTRAINT "system_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
