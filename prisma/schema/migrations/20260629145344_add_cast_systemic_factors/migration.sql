-- CreateTable
CREATE TABLE "cast_systemic_category" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "project_id" INTEGER NOT NULL,

    CONSTRAINT "cast_systemic_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cast_systemic_category_factor" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "category_id" INTEGER NOT NULL,

    CONSTRAINT "cast_systemic_category_factor_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "cast_systemic_category" ADD CONSTRAINT "cast_systemic_category_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cast_systemic_category_factor" ADD CONSTRAINT "cast_systemic_category_factor_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "cast_systemic_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;
