import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validateIdempotencyKey } from "../middleware/idempotency.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import {
  createRideSchema,
  rideIdSchema,
  updateRideStatusSchema,
} from "../schemas/rideSchemas.js";
import {
  cancelCustomerRide,
  createRide,
  acceptRide,
  getCustomerRide,
  listCustomerRides,
  listAvailableRides,
  listAssignedRides,
  updateRideStatus,
} from "../services/rideService.js";

export const rideRouter = Router();

rideRouter.use(authenticate);

rideRouter.post(
  "/",
  requireRole(Role.CUSTOMER),
  validateIdempotencyKey,
  validateBody(createRideSchema),
  async (request, response, next) => {
    try {
      const ride = await createRide(
        request.user.id,
        request.body,
        request.idempotencyKey,
      );
      response.status(201).json({ ride });
    } catch (error) {
      next(error);
    }
  },
);

rideRouter.get("/", requireRole(Role.CUSTOMER), async (request, response, next) => {
  try {
    const rides = await listCustomerRides(request.user.id);
    response.json({ rides });
  } catch (error) {
    next(error);
  }
});

rideRouter.get(
  "/available",
  requireRole(Role.DRIVER),
  async (request, response, next) => {
    try {
      const rides = await listAvailableRides();
      response.json({ rides });
    } catch (error) {
      next(error);
    }
  },
);

rideRouter.get(
  "/assigned",
  requireRole(Role.DRIVER),
  async (request, response, next) => {
    try {
      const rides = await listAssignedRides(request.user.id);
      response.json({ rides });
    } catch (error) {
      next(error);
    }
  },
);

rideRouter.get(
  "/:id",
  requireRole(Role.CUSTOMER),
  validateParams(rideIdSchema),
  async (request, response, next) => {
    try {
      const ride = await getCustomerRide(request.params.id, request.user.id);
      response.json({ ride });
    } catch (error) {
      next(error);
    }
  },
);

rideRouter.post(
  "/:id/cancel",
  requireRole(Role.CUSTOMER),
  validateParams(rideIdSchema),
  async (request, response, next) => {
    try {
      const ride = await cancelCustomerRide(request.params.id, request.user.id);
      response.json({ ride });
    } catch (error) {
      next(error);
    }
  },
);

rideRouter.post(
  "/:id/accept",
  requireRole(Role.DRIVER),
  validateParams(rideIdSchema),
  async (request, response, next) => {
    try {
      const ride = await acceptRide(request.params.id, request.user.id);
      response.json({ ride });
    } catch (error) {
      next(error);
    }
  },
);

rideRouter.patch(
  "/:id/status",
  requireRole(Role.DRIVER),
  validateParams(rideIdSchema),
  validateBody(updateRideStatusSchema),
  async (request, response, next) => {
    try {
      const ride = await updateRideStatus(
        request.params.id,
        request.user.id,
        request.body.status,
      );
      response.json({ ride });
    } catch (error) {
      next(error);
    }
  },
);
