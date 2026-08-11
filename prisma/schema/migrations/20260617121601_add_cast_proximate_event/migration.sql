-- CreateEnum
CREATE TYPE "CastEventType" AS ENUM ('GAP', 'FAILURE', 'LOSS');

-- CreateTable
CREATE TABLE "cast_proximate_event" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "phase" VARCHAR(255) NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "type" "CastEventType",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "project_id" INTEGER NOT NULL,

    CONSTRAINT "cast_proximate_event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cast_technical_failure" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "event_id" INTEGER NOT NULL,

    CONSTRAINT "cast_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CastProximateEventSafetyConstraint" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CastProximateEventSafetyConstraint_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_CastProximateEventSafetyConstraint_B_index" ON "_CastProximateEventSafetyConstraint"("B");

-- AddForeignKey
ALTER TABLE "cast_proximate_event" ADD CONSTRAINT "cast_proximate_event_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cast_technical_failure" ADD CONSTRAINT "cast_technical_failure_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "cast_proximate_event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastProximateEventSafetyConstraint" ADD CONSTRAINT "_CastProximateEventSafetyConstraint_A_fkey" FOREIGN KEY ("A") REFERENCES "cast_proximate_event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CastProximateEventSafetyConstraint" ADD CONSTRAINT "_CastProximateEventSafetyConstraint_B_fkey" FOREIGN KEY ("B") REFERENCES "cast_safety_constraint"("id") ON DELETE CASCADE ON UPDATE CASCADE;
