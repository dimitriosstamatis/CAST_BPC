-- CreateTable
CREATE TABLE "cast_control_structure" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cast_control_structure_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cast_control_structure_projectId_key" ON "cast_control_structure"("projectId");

-- AddForeignKey
ALTER TABLE "cast_control_structure" ADD CONSTRAINT "cast_control_structure_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
