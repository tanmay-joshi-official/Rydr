import { Router } from "express";
import { z } from "zod";
import { validateBody } from "../middleware/validate.js";
import { login } from "../services/authService.js";

const loginSchema = z.object({
  email: z.string().email("A valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const authRouter = Router();

authRouter.post("/login", validateBody(loginSchema), async (request, response, next) => {
  try {
    const result = await login(request.body.email, request.body.password);
    response.json(result);
  } catch (error) {
    next(error);
  }
});
