/*
  Warnings:

  - You are about to drop the `_ControllerConstraintHazards` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_ControllerConstraintHazards" DROP CONSTRAINT "_ControllerConstraintHazards_A_fkey";

-- DropForeignKey
ALTER TABLE "_ControllerConstraintHazards" DROP CONSTRAINT "_ControllerConstraintHazards_B_fkey";

-- DropTable
DROP TABLE "_ControllerConstraintHazards";
