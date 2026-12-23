import { Role } from "@prisma/client";
import { AppError } from "../utils/errors.js";
import { verifyAccessToken } from "../utils/auth.js";

export function authenticate(request, _response, next) {
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    next(new AppError(401, "AUTH_REQUIRED", "Authentication is required"));
    return;
  }

  try {
    const payload = verifyAccessToken(authorization.slice(7));
    request.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new AppError(401, "INVALID_TOKEN", "Authentication token is invalid or expired"));
  }
}

export function requireRole(...allowedRoles) {
  return (request, _response, next) => {
    if (!request.user || !allowedRoles.includes(request.user.role)) {
      next(new AppError(403, "FORBIDDEN", "You do not have permission to perform this action"));
      return;
    }

    next();
  };
}
