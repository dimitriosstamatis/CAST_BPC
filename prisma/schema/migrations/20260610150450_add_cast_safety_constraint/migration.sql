-- CreateTable
CREATE TABLE "cast_safety_constraint" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "violated" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "project_id" INTEGER NOT NULL,

    CONSTRAINT "cast_safety_constraint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CastHazardSafetyConstraint" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CastHazardSafetyConstraint_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_CastHazardSafetyConstraint_B_index" ON "_CastHazardSafetyConstraint"("B");

-- AddForeignKey
ALTER TABLE "cast_safety_constraint" ADD CONSTRAINT "cast_safety_constraint_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastHazardSafetyConstraint" ADD CONSTRAINT "_CastHazardSafetyConstraint_A_fkey" FOREIGN KEY ("A") REFERENCES "cast_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastHazardSafetyConstraint" ADD CONSTRAINT "_CastHazardSafetyConstraint_B_fkey" FOREIGN KEY ("B") REFERENCES "cast_safety_constraint"("id") ON DELETE CASCADE ON UPDATE CASCADE;
