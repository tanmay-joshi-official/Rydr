export function calculateAdminMetrics(rides) {
  const activeStatuses = ["ACCEPTED", "DRIVER_ARRIVING", "STARTED"];
  const completedRides = rides.filter((ride) => ride.status === "COMPLETED");

  return {
    totalRides: rides.length,
    requestedRides: rides.filter((ride) => ride.status === "REQUESTED").length,
    activeRides: rides.filter((ride) => activeStatuses.includes(ride.status)).length,
    completedRides: completedRides.length,
    cancelledRides: rides.filter((ride) => ride.status === "CANCELLED").length,
    completedRevenue: completedRides.reduce(
      (total, ride) => total + Number(ride.estimatedFare),
      0,
    ),
  };
}
