import { prisma } from "../config/database.js";
import { calculateAdminMetrics } from "../utils/adminMetrics.js";

function serializeRide(ride) {
  return {
    ...ride,
    estimatedDistance: ride.estimatedDistance?.toString(),
    estimatedFare: ride.estimatedFare?.toString(),
  };
}

function buildRideWhere(query) {
  const where = {};

  if (query.status) where.status = query.status;
  if (query.driverId) where.driverId = query.driverId;
  if (query.customerId) where.customerId = query.customerId;

  if (query.date) {
    const start = new Date(`${query.date}T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);

    where.createdAt = {
      gte: start,
      lt: end,
    };
  }

  return where;
}

export async function getAdminDashboard(query) {
  const where = buildRideWhere(query);

  const [allRides, filteredRides, filterOptions] = await Promise.all([
    prisma.ride.findMany({
      select: {
        status: true,
        estimatedFare: true,
      },
    }),
    prisma.ride.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    Promise.all([
      prisma.user.findMany({
        where: { role: "DRIVER" },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
        },
      }),
      prisma.user.findMany({
        where: { role: "CUSTOMER" },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
        },
      }),
    ]),
  ]);

  const [drivers, customers] = filterOptions;
  const metrics = calculateAdminMetrics(allRides);

  return {
    metrics,
    rides: filteredRides.map(serializeRide),
    filterOptions: {
      drivers,
      customers,
    },
  };
}
