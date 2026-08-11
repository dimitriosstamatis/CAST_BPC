-- CreateEnum
CREATE TYPE "CastStep" AS ENUM ('BASIC_INFO', 'CONTROL_STRUCTURE', 'COMPONENT_ANALYSIS', 'SYSTEMIC_FACTORS', 'RECOMMENDATIONS');

-- CreateTable
CREATE TABLE "cast_step_status" (
    "id" SERIAL NOT NULL,
    "step" "CastStep" NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "project_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cast_step_status_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cast_step_status_project_id_step_key" ON "cast_step_status"("project_id", "step");

-- AddForeignKey
ALTER TABLE "cast_step_status" ADD CONSTRAINT "cast_step_status_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
