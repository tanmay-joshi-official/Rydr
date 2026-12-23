import { AppError } from "../utils/errors.js";

export function validateQuery(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse(request.query);

    if (!result.success) {
      next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Query parameter validation failed",
          result.error.flatten().fieldErrors,
        ),
      );
      return;
    }

    request.validatedQuery = result.data;
    next();
  };
}
