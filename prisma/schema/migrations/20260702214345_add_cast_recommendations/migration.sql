-- CreateTable
CREATE TABLE "cast_recommendation" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "componentId" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "project_id" INTEGER NOT NULL,

    CONSTRAINT "cast_recommendation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CastRecommendationToCastSystemicFactor" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CastRecommendationToCastSystemicFactor_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_CastRecommendationToCastSystemicFactor_B_index" ON "_CastRecommendationToCastSystemicFactor"("B");

-- AddForeignKey
ALTER TABLE "cast_recommendation" ADD CONSTRAINT "cast_recommendation_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastRecommendationToCastSystemicFactor" ADD CONSTRAINT "_CastRecommendationToCastSystemicFactor_A_fkey" FOREIGN KEY ("A") REFERENCES "cast_recommendation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastRecommendationToCastSystemicFactor" ADD CONSTRAINT "_CastRecommendationToCastSystemicFactor_B_fkey" FOREIGN KEY ("B") REFERENCES "cast_systemic_category_factor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
