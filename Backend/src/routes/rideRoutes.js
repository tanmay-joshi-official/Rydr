import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validateIdempotencyKey } from "../middleware/idempotency.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import {
  createRideSchema,
  rideIdSchema,
} from "../schemas/rideSchemas.js";
import {
  cancelCustomerRide,
  createRide,
  getCustomerRide,
  listCustomerRides,
} from "../services/rideService.js";

export const rideRouter = Router();

rideRouter.use(authenticate, requireRole(Role.CUSTOMER));

rideRouter.post(
  "/",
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

rideRouter.get("/", async (request, response, next) => {
  try {
    const rides = await listCustomerRides(request.user.id);
    response.json({ rides });
  } catch (error) {
    next(error);
  }
});

rideRouter.get(
  "/:id",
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
