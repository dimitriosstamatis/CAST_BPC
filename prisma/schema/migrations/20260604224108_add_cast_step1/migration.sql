-- CreateTable
CREATE TABLE "cast_loss" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "project_id" INTEGER NOT NULL,

    CONSTRAINT "cast_loss_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cast_hazard" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "project_id" INTEGER NOT NULL,

    CONSTRAINT "cast_hazard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CastHazardLoss" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CastHazardLoss_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_CastHazardLoss_B_index" ON "_CastHazardLoss"("B");

-- AddForeignKey
ALTER TABLE "cast_loss" ADD CONSTRAINT "cast_loss_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cast_hazard" ADD CONSTRAINT "cast_hazard_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastHazardLoss" ADD CONSTRAINT "_CastHazardLoss_A_fkey" FOREIGN KEY ("A") REFERENCES "cast_hazard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastHazardLoss" ADD CONSTRAINT "_CastHazardLoss_B_fkey" FOREIGN KEY ("B") REFERENCES "cast_loss"("id") ON DELETE CASCADE ON UPDATE CASCADE;
