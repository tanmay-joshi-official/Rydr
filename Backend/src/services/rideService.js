import { Prisma } from "@prisma/client";
import { prisma } from "../config/database.js";
import { AppError } from "../utils/errors.js";
import {
  calculateFare,
  canCancelRide,
  canTransitionRide,
  estimateDistance,
  isRideOwnedByCustomer,
} from "../utils/rideRules.js";

function serializeRide(ride) {
  return {
    ...ride,
    estimatedDistance: ride.estimatedDistance?.toString(),
    estimatedFare: ride.estimatedFare?.toString(),
  };
}

const customerDetails = {
  customer: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

async function findRideForDriver(id, driverId) {
  const ride = await prisma.ride.findUnique({
    where: { id },
    include: customerDetails,
  });

  if (!ride || ride.driverId !== driverId) {
    throw new AppError(
      404,
      "ASSIGNED_RIDE_NOT_FOUND",
      "The requested assigned ride was not found",
    );
  }

  return ride;
}

async function findRideForCustomer(id, customerId) {
  const ride = await prisma.ride.findUnique({
    where: { id },
    include: {
      driver: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      statusHistory: {
        orderBy: { timestamp: "asc" },
        include: {
          changedBy: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      },
    },
  });

  if (!isRideOwnedByCustomer(ride, customerId)) {
    throw new AppError(404, "RIDE_NOT_FOUND", "The requested booking was not found");
  }

  return ride;
}

export async function createRide(customerId, input, idempotencyKey, database = prisma) {
  if (idempotencyKey) {
    const existing = await database.ride.findUnique({
      where: { idempotencyKey },
    });

    if (existing) {
      if (!isRideOwnedByCustomer(existing, customerId)) {
        throw new AppError(409, "IDEMPOTENCY_CONFLICT", "The idempotency key is already in use");
      }
      return serializeRide(existing);
    }
  }

  const distance = estimateDistance(input.pickup, input.destination);
  const fare = calculateFare(distance);

  try {
    const ride = await database.$transaction(async (transaction) => {
      const createdRide = await transaction.ride.create({
        data: {
          customerId,
          pickup: input.pickup,
          destination: input.destination,
          requestedAt: input.requestedAt,
          notes: input.notes,
          estimatedDistance: distance,
          estimatedFare: fare,
          idempotencyKey,
          status: "REQUESTED",
        },
      });

      await transaction.rideStatusHistory.create({
        data: {
          rideId: createdRide.id,
          previousStatus: null,
          newStatus: "REQUESTED",
          changedById: customerId,
        },
      });

      return createdRide;
    });

    return serializeRide(ride);
  } catch (error) {
    if (
      idempotencyKey &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await database.ride.findUnique({
        where: { idempotencyKey },
      });

      if (existing && isRideOwnedByCustomer(existing, customerId)) {
        return serializeRide(existing);
      }
    }

    throw error;
  }
}

export async function listCustomerRides(customerId) {
  const rides = await prisma.ride.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
    include: {
      driver: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return rides.map(serializeRide);
}

export async function getCustomerRide(id, customerId) {
  const ride = await findRideForCustomer(id, customerId);
  return serializeRide(ride);
}

export async function cancelCustomerRide(id, customerId) {
  const ride = await findRideForCustomer(id, customerId);

  if (!canCancelRide(ride.status)) {
    throw new AppError(
      409,
      "RIDE_CANNOT_BE_CANCELLED",
      "This booking can no longer be cancelled",
    );
  }

  const cancelledRide = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.ride.updateMany({
      where: {
        id,
        customerId,
        status: { in: ["REQUESTED", "ACCEPTED", "DRIVER_ARRIVING"] },
      },
      data: { status: "CANCELLED" },
    });

    if (updated.count !== 1) {
      throw new AppError(
        409,
        "RIDE_CANNOT_BE_CANCELLED",
        "This booking changed before it could be cancelled",
      );
    }

    await transaction.rideStatusHistory.create({
      data: {
        rideId: id,
        previousStatus: ride.status,
        newStatus: "CANCELLED",
        changedById: customerId,
      },
    });

    return transaction.ride.findUnique({
      where: { id },
      include: {
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        statusHistory: {
          orderBy: { timestamp: "asc" },
          include: {
            changedBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },
      },
    });
  });

  return serializeRide(cancelledRide);
}

export async function listAvailableRides() {
  const rides = await prisma.ride.findMany({
    where: {
      status: "REQUESTED",
      driverId: null,
    },
    orderBy: { requestedAt: "asc" },
    include: customerDetails,
  });

  return rides.map(serializeRide);
}

export async function listAssignedRides(driverId) {
  const rides = await prisma.ride.findMany({
    where: {
      driverId,
      status: {
        in: ["ACCEPTED", "DRIVER_ARRIVING", "STARTED", "COMPLETED"],
      },
    },
    orderBy: { updatedAt: "desc" },
    include: customerDetails,
  });

  return rides.map(serializeRide);
}

export async function acceptRide(id, driverId, database = prisma) {
  const ride = await database.$transaction(async (transaction) => {
    const updated = await transaction.ride.updateMany({
      where: {
        id,
        status: "REQUESTED",
        driverId: null,
      },
      data: {
        driverId,
        status: "ACCEPTED",
      },
    });

    if (updated.count !== 1) {
      throw new AppError(
        409,
        "RIDE_ALREADY_ACCEPTED",
        "This ride is no longer available for acceptance",
      );
    }

    await transaction.rideStatusHistory.create({
      data: {
        rideId: id,
        previousStatus: "REQUESTED",
        newStatus: "ACCEPTED",
        changedById: driverId,
      },
    });

    return transaction.ride.findUnique({
      where: { id },
      include: customerDetails,
    });
  });

  return serializeRide(ride);
}

export async function updateRideStatus(id, driverId, newStatus) {
  const ride = await findRideForDriver(id, driverId);

  if (!canTransitionRide(ride.status, newStatus)) {
    throw new AppError(
      409,
      "INVALID_RIDE_TRANSITION",
      `A ride cannot move from ${ride.status} to ${newStatus}`,
    );
  }

  const updatedRide = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.ride.updateMany({
      where: {
        id,
        driverId,
        status: ride.status,
      },
      data: { status: newStatus },
    });

    if (updated.count !== 1) {
      throw new AppError(
        409,
        "RIDE_STATUS_CHANGED",
        "This ride status changed before the update could be applied",
      );
    }

    await transaction.rideStatusHistory.create({
      data: {
        rideId: id,
        previousStatus: ride.status,
        newStatus,
        changedById: driverId,
      },
    });

    return transaction.ride.findUnique({
      where: { id },
      include: customerDetails,
    });
  });

  return serializeRide(updatedRide);
}
