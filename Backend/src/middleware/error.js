import { Prisma } from "@prisma/client";
import { AppError } from "../utils/errors.js";

export function notFound(request, _response, next) {
  next(new AppError(404, "NOT_FOUND", `No route matches ${request.method} ${request.originalUrl}`));
}

export function errorHandler(error, _request, response, _next) {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    response.status(409).json({
      error: {
        code: "CONFLICT",
        message: "A record with these values already exists",
      },
    });
    return;
  }

  console.error(error);
  response.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    },
  });
}
