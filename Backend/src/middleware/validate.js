import { AppError } from "../utils/errors.js";

export function validateBody(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Request validation failed",
          result.error.flatten().fieldErrors,
        ),
      );
      return;
    }

    request.body = result.data;
    next();
  };
}

export function validateParams(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse(request.params);

    if (!result.success) {
      next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Route parameter validation failed",
          result.error.flatten().fieldErrors,
        ),
      );
      return;
    }

    request.params = result.data;
    next();
  };
}
