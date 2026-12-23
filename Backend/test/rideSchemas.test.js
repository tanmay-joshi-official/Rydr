import test from "node:test";
import assert from "node:assert/strict";
import {
  createRideSchema,
  idempotencyKeySchema,
  rideIdSchema,
  updateRideStatusSchema,
} from "../src/schemas/rideSchemas.js";

test("accepts a valid customer booking", () => {
  const result = createRideSchema.safeParse({
    pickup: "Central Station",
    destination: "Airport",
    requestedAt: "2026-12-24T10:30:00+05:30",
    notes: "Call on arrival",
  });

  assert.equal(result.success, true);
  assert.ok(result.data.requestedAt instanceof Date);
});

test("rejects a booking with missing required fields", () => {
  const result = createRideSchema.safeParse({
    destination: "Airport",
    requestedAt: "2026-12-24T10:30:00+05:30",
  });

  assert.equal(result.success, false);
  assert.ok(result.error.flatten().fieldErrors.pickup);
});

test("accepts a valid UUID booking ID", () => {
  const result = rideIdSchema.safeParse({
    id: "123e4567-e89b-12d3-a456-426614174000",
  });

  assert.equal(result.success, true);
});

test("accepts a valid idempotency key", () => {
  assert.equal(idempotencyKeySchema.safeParse("booking-123456789").success, true);
});

test("accepts a valid driver status update", () => {
  assert.equal(updateRideStatusSchema.safeParse({ status: "STARTED" }).success, true);
});

test("rejects an unsupported driver status update", () => {
  assert.equal(updateRideStatusSchema.safeParse({ status: "REQUESTED" }).success, false);
});
