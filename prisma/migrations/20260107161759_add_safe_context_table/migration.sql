-- CreateTable
CREATE TABLE IF NOT EXISTS "safe_context" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "controlActionId" INTEGER NOT NULL,
    "projectId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "safe_context_pkey" PRIMARY KEY ("id")
);

-- Add safeContextId column to context_condition if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='context_condition' AND column_name='safeContextId'
    ) THEN
        ALTER TABLE "context_condition" ADD COLUMN "safeContextId" INTEGER;
    END IF;
END $$;

-- Make unsafeControlActionId nullable if it's not already
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='context_condition' 
        AND column_name='unsafeControlActionId' 
        AND is_nullable = 'NO'
    ) THEN
        ALTER TABLE "context_condition" ALTER COLUMN "unsafeControlActionId" DROP NOT NULL;
    END IF;
END $$;

-- Add foreign key constraints
ALTER TABLE "safe_context" ADD CONSTRAINT "safe_context_controlActionId_fkey" 
    FOREIGN KEY ("controlActionId") REFERENCES "control_action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "safe_context" ADD CONSTRAINT "safe_context_projectId_fkey" 
    FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name='context_condition_safeContextId_fkey'
    ) THEN
        ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_safeContextId_fkey" 
            FOREIGN KEY ("safeContextId") REFERENCES "safe_context"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- Add check constraint to ensure either unsafeControlActionId or safeContextId is set (but not both)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name='context_condition_safe_or_unsafe_check'
    ) THEN
        ALTER TABLE "context_condition" ADD CONSTRAINT "context_condition_safe_or_unsafe_check" 
            CHECK (("unsafeControlActionId" IS NOT NULL AND "safeContextId" IS NULL) OR 
                   ("unsafeControlActionId" IS NULL AND "safeContextId" IS NOT NULL));
    END IF;
END $$;

