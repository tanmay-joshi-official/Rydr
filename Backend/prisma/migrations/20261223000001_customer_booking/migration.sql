ALTER TABLE "rides"
  ADD COLUMN "notes" TEXT,
  ADD COLUMN "idempotencyKey" TEXT;

CREATE UNIQUE INDEX "rides_idempotencyKey_key"
  ON "rides"("idempotencyKey");
