import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateFare,
  canTransitionRide,
  canCancelRide,
  estimateDistance,
  isRideOwnedByCustomer,
} from "../src/utils/rideRules.js";

test("calculates a deterministic estimated distance", () => {
  const first = estimateDistance("Central Station", "Airport");
  const second = estimateDistance("Central Station", "Airport");

  assert.equal(first, second);
  assert.ok(first >= 2 && first <= 25);
});

test("calculates fare from base fare and distance", () => {
  assert.equal(calculateFare(10), 170);
});

test("allows cancellation before the ride starts", () => {
  assert.equal(canCancelRide("REQUESTED"), true);
  assert.equal(canCancelRide("ACCEPTED"), true);
  assert.equal(canCancelRide("DRIVER_ARRIVING"), true);
});

test("rejects cancellation after the ride starts", () => {
  assert.equal(canCancelRide("STARTED"), false);
  assert.equal(canCancelRide("COMPLETED"), false);
  assert.equal(canCancelRide("CANCELLED"), false);
});

test("allows a customer to access only their own ride", () => {
  assert.equal(isRideOwnedByCustomer({ customerId: "customer-1" }, "customer-1"), true);
  assert.equal(isRideOwnedByCustomer({ customerId: "customer-2" }, "customer-1"), false);
});

test("allows only the supported driver lifecycle transitions", () => {
  assert.equal(canTransitionRide("REQUESTED", "ACCEPTED"), true);
  assert.equal(canTransitionRide("ACCEPTED", "DRIVER_ARRIVING"), true);
  assert.equal(canTransitionRide("DRIVER_ARRIVING", "STARTED"), true);
  assert.equal(canTransitionRide("STARTED", "COMPLETED"), true);
  assert.equal(canTransitionRide("ACCEPTED", "COMPLETED"), false);
  assert.equal(canTransitionRide("COMPLETED", "CANCELLED"), false);
});
