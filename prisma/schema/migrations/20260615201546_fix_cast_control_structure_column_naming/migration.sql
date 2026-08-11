/*
  Warnings:

  - You are about to drop the column `projectId` on the `cast_control_structure` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[project_id]` on the table `cast_control_structure` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `project_id` to the `cast_control_structure` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "cast_control_structure" DROP CONSTRAINT "cast_control_structure_projectId_fkey";

-- DropIndex
DROP INDEX "cast_control_structure_projectId_key";

-- AlterTable
ALTER TABLE "cast_control_structure" DROP COLUMN "projectId",
ADD COLUMN     "project_id" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "cast_control_structure_project_id_key" ON "cast_control_structure"("project_id");

-- AddForeignKey
ALTER TABLE "cast_control_structure" ADD CONSTRAINT "cast_control_structure_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
