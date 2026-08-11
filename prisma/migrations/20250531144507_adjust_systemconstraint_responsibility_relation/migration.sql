/*
  Warnings:

  - You are about to drop the column `responsibilityId` on the `sub_safety_constraint` table. All the data in the column will be lost.
  - You are about to drop the column `responsibilityId` on the `system_constraint` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "sub_safety_constraint" DROP CONSTRAINT "sub_safety_constraint_responsibilityId_fkey";

-- DropForeignKey
ALTER TABLE "system_constraint" DROP CONSTRAINT "system_constraint_responsibilityId_fkey";

-- AlterTable
ALTER TABLE "sub_safety_constraint" DROP COLUMN "responsibilityId";

-- AlterTable
ALTER TABLE "system_constraint" DROP COLUMN "responsibilityId";

-- CreateTable
CREATE TABLE "_ResponsibilitySystemConstraints" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ResponsibilitySystemConstraints_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ResponsibilitySubSystemConstraints" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ResponsibilitySubSystemConstraints_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ResponsibilitySystemConstraints_B_index" ON "_ResponsibilitySystemConstraints"("B");

-- CreateIndex
CREATE INDEX "_ResponsibilitySubSystemConstraints_B_index" ON "_ResponsibilitySubSystemConstraints"("B");

-- AddForeignKey
ALTER TABLE "_ResponsibilitySystemConstraints" ADD CONSTRAINT "_ResponsibilitySystemConstraints_A_fkey" FOREIGN KEY ("A") REFERENCES "responsibility"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ResponsibilitySystemConstraints" ADD CONSTRAINT "_ResponsibilitySystemConstraints_B_fkey" FOREIGN KEY ("B") REFERENCES "system_constraint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ResponsibilitySubSystemConstraints" ADD CONSTRAINT "_ResponsibilitySubSystemConstraints_A_fkey" FOREIGN KEY ("A") REFERENCES "responsibility"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ResponsibilitySubSystemConstraints" ADD CONSTRAINT "_ResponsibilitySubSystemConstraints_B_fkey" FOREIGN KEY ("B") REFERENCES "sub_safety_constraint"("id") ON DELETE CASCADE ON UPDATE CASCADE;
