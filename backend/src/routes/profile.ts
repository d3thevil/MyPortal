import { hash, verify } from "argon2";
import { json, Router, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import {
  currentAccount,
  establishSession,
  readBody,
} from "../controllers/auth.js";
import { protectAuthWrites, requireAuth } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";
import { User } from "../models/User.js";

export function createProfileRouter(sessions: RequestHandler, origin: string) {
  const router = Router();
  const parseJson = json({ limit: "16kb", inflate: false });
  const limit = rateLimit({
    windowMs: 900000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => req.session.userId!,
    handler: () => {
      throw new ApiError(
        429,
        "RATE_LIMITED",
        "Too many changes. Try again later.",
      );
    },
  });
  router.use(protectAuthWrites(origin, false), sessions, requireAuth);
  const requireJson: RequestHandler = (req, _res, next) => {
    if (!req.is("application/json"))
      throw new ApiError(
        415,
        "UNSUPPORTED_MEDIA_TYPE",
        "Send an application/json body.",
      );
    next();
  };
  router.get("/", currentAccount);
  router.patch("/", requireJson, parseJson, async (req, res) => {
    const { name } = readBody(req.body, ["name"]);
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Enter a name of 1–100 characters.",
      );
    }
    await User.updateOne(
      { _id: req.session.userId },
      { $set: { name: name.trim() } },
    );
    await currentAccount(req, res);
  });

  router.patch("/password", limit, requireJson, parseJson, async (req, res) => {
    const { currentPassword, password, confirmPassword } = readBody(req.body, [
      "currentPassword",
      "password",
      "confirmPassword",
    ]);
    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      currentPassword.length > 128 ||
      typeof password !== "string" ||
      password.length < 12 ||
      password.length > 128 ||
      password !== confirmPassword ||
      password === currentPassword
    ) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Enter your current password and matching new passwords of 12–128 characters, different from the current password.",
      );
    }
    const user = await User.findById(req.session.userId).select(
      "+passwordHash +sessionVersion",
    );
    if (!user || (user.sessionVersion ?? 0) !== (req.session.version ?? 0))
      throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
    if (!(await verify(user.passwordHash, currentPassword)))
      throw new ApiError(
        400,
        "INCORRECT_PASSWORD",
        "The current password is incorrect.",
      );
    const version = user.sessionVersion ?? 0;
    const update = await User.updateOne(
      { _id: user._id, passwordHash: user.passwordHash },
      {
        $set: { passwordHash: await hash(password) },
        $inc: { sessionVersion: 1 },
      },
    );
    if (!update.modifiedCount)
      throw new ApiError(
        409,
        "PASSWORD_CHANGED",
        "The password has already changed. Sign in again.",
      );
    await establishSession(req, user._id.toString(), version + 1);
    res.json({ success: true, data: {} });
  });

  return router;
}
