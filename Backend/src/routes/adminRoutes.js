import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validateQuery } from "../middleware/validateQuery.js";
import { adminMetricsQuerySchema } from "../schemas/adminSchemas.js";
import { getAdminDashboard } from "../services/adminService.js";

export const adminRouter = Router();

adminRouter.use(authenticate, requireRole(Role.ADMIN));

adminRouter.get(
  "/metrics",
  validateQuery(adminMetricsQuerySchema),
  async (request, response, next) => {
    try {
      const dashboard = await getAdminDashboard(request.validatedQuery);
      response.json(dashboard);
    } catch (error) {
      next(error);
    }
  },
);
