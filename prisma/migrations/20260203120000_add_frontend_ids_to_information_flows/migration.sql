-- Add stable frontend link identifiers for information-flow entities.
ALTER TABLE "feedback" ADD COLUMN "frontendId" TEXT;
ALTER TABLE "input" ADD COLUMN "frontendId" TEXT;
ALTER TABLE "output" ADD COLUMN "frontendId" TEXT;

CREATE UNIQUE INDEX "feedback_frontendId_key" ON "feedback"("frontendId");
CREATE UNIQUE INDEX "input_frontendId_key" ON "input"("frontendId");
CREATE UNIQUE INDEX "output_frontendId_key" ON "output"("frontendId");
