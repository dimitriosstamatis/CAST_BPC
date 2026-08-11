/*
  Warnings:

  - The values [COMMUNICATION_ISSUE,DELAYED_FEEDBACK,INTERPRETATION_ISSUE] on the enum `SpecificCauseCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "SpecificCauseCategory_new" AS ENUM ('FLAWED_ALGORITHM', 'WRONG_PROCESS_MODEL', 'SENSOR_FAILURE', 'ACTUATOR_FAILURE', 'WRONG_CONTROL_ACTION', 'WRONG_FEEDBACK', 'MISSING_INFO', 'WRONG_INPUT', 'COMPONENT_FAILURE', 'ENVIRONMENTAL_DISTURBANCE');
ALTER TABLE "causal_factor" ALTER COLUMN "specificType" TYPE "SpecificCauseCategory_new" USING ("specificType"::text::"SpecificCauseCategory_new");
ALTER TYPE "SpecificCauseCategory" RENAME TO "SpecificCauseCategory_old";
ALTER TYPE "SpecificCauseCategory_new" RENAME TO "SpecificCauseCategory";
DROP TYPE "SpecificCauseCategory_old";
COMMIT;
