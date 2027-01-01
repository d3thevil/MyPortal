import type { RequestHandler } from "express";
import { ApiError } from "./errors.js";
import { User } from "../models/User.js";

export const requireAuth: RequestHandler = async (req, res, next) => {
  const user =
    req.session.userId &&
    (await User.findById(req.session.userId)
      .select("name email createdAt role sessionVersion")
      .lean());
  if (!user || (user.sessionVersion ?? 0) !== (req.session.version ?? 0)) {
    throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
  }
  res.locals.account = user;
  next();
};

export function protectAuthWrites(
  origin: string,
  requireJson = true,
): RequestHandler {
  return (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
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
      if (requireJson && !req.is("application/json")) {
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
