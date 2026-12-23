import { AppError } from "../utils/errors.js";
import { idempotencyKeySchema } from "../schemas/rideSchemas.js";

export function validateIdempotencyKey(request, _response, next) {
  const value = request.headers["idempotency-key"];

  if (value === undefined) {
    next();
    return;
  }

  const result = idempotencyKeySchema.safeParse(value);

  if (!result.success) {
    next(
      new AppError(
        400,
        "VALIDATION_ERROR",
        "Idempotency-Key must be 16-128 letters, numbers, underscores, or hyphens",
      ),
    );
    return;
  }

  request.idempotencyKey = result.data;
  next();
}
