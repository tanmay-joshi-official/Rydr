import { z } from "zod";

export const adminMetricsQuerySchema = z.object({
  status: z
    .enum([
      "REQUESTED",
      "ACCEPTED",
      "DRIVER_ARRIVING",
      "STARTED",
      "COMPLETED",
      "CANCELLED",
    ])
    .optional(),
  driverId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "A valid YYYY-MM-DD date is required")
    .optional(),
});
