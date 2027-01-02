import { json, Router, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import {
  currentAccount,
  loginAccount,
  logoutAccount,
  registerAccount,
  requestSignupCode,
} from "../controllers/auth.js";
import { ApiError } from "../middleware/errors.js";
import { protectAuthWrites, requireAuth } from "../middleware/auth.js";

export function createAuthRouter(sessions: RequestHandler, origin: string) {
  const router = Router();
  const limit = (max: number) =>
    rateLimit({
      windowMs: 900000,
      limit: max,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_req, _res, next) =>
        next(
          new ApiError(
            429,
            "RATE_LIMITED",
            "Too many attempts. Try again later.",
          ),
        ),
    });
  const parseJson = json({ limit: "16kb", inflate: false });
  router.use(protectAuthWrites(origin));
  router.post("/register/code", limit(6), parseJson, requestSignupCode);
  router.post("/register", limit(10), parseJson, registerAccount);
  router.post("/login", limit(20), parseJson, sessions, loginAccount);
  router.post("/logout", parseJson, sessions, logoutAccount);
  router.get("/me", sessions, requireAuth, currentAccount);
  return router;
}
