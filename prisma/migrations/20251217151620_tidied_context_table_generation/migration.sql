/*
  Warnings:

  - You are about to drop the column `modelVariableIds` on the `context_condition` table. All the data in the column will be lost.
  - You are about to drop the column `contextConditionId` on the `model_variable` table. All the data in the column will be lost.
  - Added the required column `modelVariableId` to the `context_condition` table without a default value. This is not possible if the table is not empty.
  - Added the required column `value` to the `context_condition` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "context_condition" DROP CONSTRAINT "context_condition_projectId_fkey";

-- DropForeignKey
ALTER TABLE "model_variable" DROP CONSTRAINT "model_variable_contextConditionId_fkey";

-- AlterTable
ALTER TABLE "context_condition" DROP COLUMN "modelVariableIds",
ADD COLUMN     "modelVariableId" INTEGER NOT NULL,
ADD COLUMN     "value" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "model_variable" DROP COLUMN "contextConditionId";

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_modelVariableId_fkey" FOREIGN KEY ("modelVariableId") REFERENCES "model_variable"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
