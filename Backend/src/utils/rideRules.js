export const BASE_FARE = 50;
export const PER_KILOMETRE_RATE = 12;

export function estimateDistance(pickup, destination) {
  const input = `${pickup.toLowerCase()}|${destination.toLowerCase()}`;
  let hash = 0;

  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }

  return Number((2 + (hash % 2300) / 100).toFixed(2));
}

export function calculateFare(distance) {
  return Number((BASE_FARE + distance * PER_KILOMETRE_RATE).toFixed(2));
}

export function canCancelRide(status) {
  return ["REQUESTED", "ACCEPTED", "DRIVER_ARRIVING"].includes(status);
}

export function isRideOwnedByCustomer(ride, customerId) {
  return Boolean(ride && ride.customerId === customerId);
}

export const ALLOWED_RIDE_TRANSITIONS = {
  REQUESTED: ["ACCEPTED"],
  ACCEPTED: ["DRIVER_ARRIVING"],
  DRIVER_ARRIVING: ["STARTED"],
  STARTED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransitionRide(fromStatus, toStatus) {
  return ALLOWED_RIDE_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
}
