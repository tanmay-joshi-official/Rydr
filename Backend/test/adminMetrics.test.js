import test from "node:test";
import assert from "node:assert/strict";
import { calculateAdminMetrics } from "../src/utils/adminMetrics.js";

test("calculates all admin metrics from ride statuses", () => {
  const rides = [
    { status: "REQUESTED", estimatedFare: "100" },
    { status: "ACCEPTED", estimatedFare: "120" },
    { status: "DRIVER_ARRIVING", estimatedFare: "130" },
    { status: "STARTED", estimatedFare: "140" },
    { status: "COMPLETED", estimatedFare: "150" },
    { status: "COMPLETED", estimatedFare: "250" },
    { status: "CANCELLED", estimatedFare: "80" },
  ];

  assert.deepEqual(calculateAdminMetrics(rides), {
    totalRides: 7,
    requestedRides: 1,
    activeRides: 3,
    completedRides: 2,
    cancelledRides: 1,
    completedRevenue: 400,
  });
});

test("returns zero metrics for an empty result", () => {
  assert.deepEqual(calculateAdminMetrics([]), {
    totalRides: 0,
    requestedRides: 0,
    activeRides: 0,
    completedRides: 0,
    cancelledRides: 0,
    completedRevenue: 0,
  });
});
