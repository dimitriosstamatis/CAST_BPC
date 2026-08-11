-- CreateEnum
CREATE TYPE "CastAnalysisStatus" AS ENUM ('OPEN', 'ANALYZED');

-- CreateTable
CREATE TABLE "cast_component_analysis" (
    "id" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "status" "CastAnalysisStatus" NOT NULL DEFAULT 'OPEN',
    "responsibilities" JSONB,
    "contributions" JSONB,
    "processModelFlaws" JSONB,
    "contextualFactors" TEXT,
    "project_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cast_component_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cast_component_analysis_project_id_componentId_key" ON "cast_component_analysis"("project_id", "componentId");

-- AddForeignKey
ALTER TABLE "cast_component_analysis" ADD CONSTRAINT "cast_component_analysis_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
