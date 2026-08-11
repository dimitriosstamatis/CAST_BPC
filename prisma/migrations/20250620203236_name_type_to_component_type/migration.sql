/*
  Warnings:

  - You are about to drop the column `type` on the `system_component` table. All the data in the column will be lost.
  - Added the required column `componentType` to the `system_component` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "system_component" DROP COLUMN "type",
ADD COLUMN     "componentType" "ComponentType" NOT NULL;
