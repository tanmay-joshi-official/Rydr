CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'DRIVER', 'ADMIN');
CREATE TYPE "RideStatus" AS ENUM (
  'REQUESTED',
  'ACCEPTED',
  'DRIVER_ARRIVING',
  'STARTED',
  'COMPLETED',
  'CANCELLED'
);

CREATE TABLE "users" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" "Role" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_role_idx" ON "users"("role");

CREATE TABLE "rides" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "customerId" UUID NOT NULL,
  "driverId" UUID,
  "pickup" TEXT NOT NULL,
  "destination" TEXT NOT NULL,
  "estimatedDistance" DECIMAL(10,2) NOT NULL,
  "estimatedFare" DECIMAL(10,2) NOT NULL,
  "status" "RideStatus" NOT NULL DEFAULT 'REQUESTED',
  "requestedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "rides_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "rides_status_idx" ON "rides"("status");
CREATE INDEX "rides_customerId_idx" ON "rides"("customerId");
CREATE INDEX "rides_driverId_idx" ON "rides"("driverId");
CREATE INDEX "rides_requestedAt_idx" ON "rides"("requestedAt");
CREATE INDEX "rides_status_requestedAt_idx" ON "rides"("status", "requestedAt");

ALTER TABLE "rides"
  ADD CONSTRAINT "rides_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "users"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "rides"
  ADD CONSTRAINT "rides_driverId_fkey"
  FOREIGN KEY ("driverId") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ride_status_history" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "rideId" UUID NOT NULL,
  "previousStatus" "RideStatus",
  "newStatus" "RideStatus" NOT NULL,
  "changedById" UUID NOT NULL,
  "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ride_status_history_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ride_status_history_rideId_timestamp_idx"
  ON "ride_status_history"("rideId", "timestamp");
CREATE INDEX "ride_status_history_changedById_idx"
  ON "ride_status_history"("changedById");

ALTER TABLE "ride_status_history"
  ADD CONSTRAINT "ride_status_history_rideId_fkey"
  FOREIGN KEY ("rideId") REFERENCES "rides"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ride_status_history"
  ADD CONSTRAINT "ride_status_history_changedById_fkey"
  FOREIGN KEY ("changedById") REFERENCES "users"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
