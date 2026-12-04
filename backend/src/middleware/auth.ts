import type { RequestHandler } from "express";
import { ApiError } from "./errors.js";

export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.session.userId) {
    throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
  }
  next();
};

export function protectAuthWrites(origin: string): RequestHandler {
  return (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method === "POST") {
      if (
        req.get("origin") !== origin ||
        req.get("x-myportal-request") !== "1"
      ) {
        throw new ApiError(
          403,
          "FORBIDDEN_ORIGIN",
          "Request must come from the MyPortal website.",
        );
      }
      if (!req.is("application/json")) {
        throw new ApiError(
          415,
          "UNSUPPORTED_MEDIA_TYPE",
          "Send an application/json body.",
        );
      }
    }
    next();
  };
}
