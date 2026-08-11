/*
  Warnings:

  - A unique constraint covering the columns `[frontendId]` on the table `control_action` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[frontendId]` on the table `system_component` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "control_action" ADD COLUMN     "frontendId" TEXT;

-- AlterTable
ALTER TABLE "system_component" ADD COLUMN     "frontendId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "control_action_frontendId_key" ON "control_action"("frontendId");

-- CreateIndex
CREATE UNIQUE INDEX "system_component_frontendId_key" ON "system_component"("frontendId");
