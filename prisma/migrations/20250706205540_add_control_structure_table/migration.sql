-- CreateTable
CREATE TABLE "control_structure" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "project_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "control_structure_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "control_structure_project_id_key" ON "control_structure"("project_id");

-- AddForeignKey
ALTER TABLE "control_structure" ADD CONSTRAINT "control_structure_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
