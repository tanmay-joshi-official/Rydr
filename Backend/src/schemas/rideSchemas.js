import { z } from "zod";

export const createRideSchema = z.object({
  pickup: z.string().trim().min(2).max(200),
  destination: z.string().trim().min(2).max(200),
  requestedAt: z
    .string()
    .datetime({ offset: true })
    .transform((value) => new Date(value)),
  notes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => value || null),
});

export const rideIdSchema = z.object({
  id: z.string().uuid(),
});

export const idempotencyKeySchema = z
  .string()
  .min(16)
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/);

export const updateRideStatusSchema = z.object({
  status: z.enum([
    "DRIVER_ARRIVING",
    "STARTED",
    "COMPLETED",
  ]),
});
