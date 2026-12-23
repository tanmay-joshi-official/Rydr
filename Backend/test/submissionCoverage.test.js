import test from "node:test";
import assert from "node:assert/strict";
import { Role } from "@prisma/client";
import { AppError } from "../src/utils/errors.js";
import { requireRole } from "../src/middleware/auth.js";
import { verifyAccessToken } from "../src/utils/auth.js";
import { createRide, acceptRide } from "../src/services/rideService.js";

test("customer booking creation writes a ride and initial history", async () => {
  const createdRide = {
    id: "123e4567-e89b-12d3-a456-426614174000",
    customerId: "customer-1",
    pickup: "Central Station",
    destination: "Airport",
    requestedAt: new Date("2026-12-24T10:30:00Z"),
    notes: null,
    estimatedDistance: "10",
    estimatedFare: "170",
    status: "REQUESTED",
  };
  const historyCalls = [];
  const database = {
    $transaction: async (callback) =>
      callback({
        ride: {
          create: async ({ data }) => {
            assert.equal(data.customerId, "customer-1");
            assert.equal(data.status, "REQUESTED");
            return createdRide;
          },
        },
        rideStatusHistory: {
          create: async ({ data }) => {
            historyCalls.push(data);
          },
        },
      }),
  };

  const ride = await createRide(
    "customer-1",
    {
      pickup: "Central Station",
      destination: "Airport",
      requestedAt: new Date("2026-12-24T10:30:00Z"),
      notes: null,
    },
    undefined,
    database,
  );

  assert.equal(ride.status, "REQUESTED");
  assert.equal(historyCalls.length, 1);
  assert.equal(historyCalls[0].newStatus, "REQUESTED");
});

test("role guard rejects a customer from a driver-only operation", () => {
  const guard = requireRole(Role.DRIVER);
  let caught;

  guard(
    { user: { id: "customer-1", role: Role.CUSTOMER } },
    {},
    (error) => {
      caught = error;
    },
  );

  assert.ok(caught instanceof AppError);
  assert.equal(caught.statusCode, 403);
  assert.equal(caught.code, "FORBIDDEN");
});

test("duplicate acceptance is rejected by conditional assignment", async () => {
  const database = {
    $transaction: async (callback) =>
      callback({
        ride: {
          updateMany: async ({ where }) => {
            assert.equal(where.status, "REQUESTED");
            assert.equal(where.driverId, null);
            return { count: 0 };
          },
        },
      }),
  };

  await assert.rejects(
    acceptRide("ride-1", "driver-1", database),
    (error) =>
      error instanceof AppError &&
      error.code === "RIDE_ALREADY_ACCEPTED" &&
      error.statusCode === 409,
  );
});

test("invalid authentication tokens are rejected", () => {
  assert.throws(
    () => verifyAccessToken("not-a-valid-jwt"),
    /jwt malformed|invalid/i,
  );
});
