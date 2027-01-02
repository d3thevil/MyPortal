import type { Request, Response } from "express";
import { verify } from "argon2";
import { User, type UserFields } from "../models/User.js";
import type { Types } from "mongoose";
import { cookieName, cookieOptions } from "../config/session.js";
import { ApiError } from "../middleware/errors.js";
import { register } from "../services/register.js";
import { sendSignupCode, signupEmail } from "../services/signupCode.js";

export function readBody(body: unknown, allowed: readonly string[]) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => !allowed.includes(key))
  ) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Send only the expected account fields.",
    );
  }
  return body as Record<string, unknown>;
}

export async function loginAccount(req: Request, res: Response) {
  const { email, password } = readBody(req.body, ["email", "password"]);
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    !password ||
    password.length > 128
  ) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Enter a valid email and password.",
    );
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+passwordHash +sessionVersion",
  );
  if (
    !user ||
    typeof user.passwordHash !== "string" ||
    !(await verify(user.passwordHash, password))
  ) {
    throw new ApiError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect.",
    );
  }
  await establishSession(req, user._id.toString(), user.sessionVersion ?? 0);
  res.json({
    success: true,
    data: { authenticated: true, user: publicAccount(user) },
  });
}

export async function establishSession(
  req: Request,
  userId: string,
  version: number,
) {
  await new Promise<void>((resolve, reject) =>
    req.session.regenerate((error) => (error ? reject(error) : resolve())),
  );
  req.session.userId = userId;
  req.session.version = version;
  await new Promise<void>((resolve, reject) =>
    req.session.save((error) => (error ? reject(error) : resolve())),
  );
}

function publicAccount(
  user: Pick<UserFields, "name" | "email" | "createdAt" | "role"> & {
    _id: Types.ObjectId;
  },
) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    role: user.role ?? "user",
  };
}

export function currentAccount(_req: Request, res: Response) {
  const user = res.locals.account;
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
  res.json({
    success: true,
    data: { user: publicAccount(user) },
  });
}

export async function logoutAccount(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) =>
    req.session.destroy((error) => (error ? reject(error) : resolve())),
  );
  res
    .clearCookie(cookieName, cookieOptions)
    .json({ success: true, data: { authenticated: false } });
}

export async function requestSignupCode(req: Request, res: Response) {
  const { email } = readBody(req.body, ["email"]);
  await sendSignupCode(signupEmail(email));
  res.set("Cache-Control", "no-store").json({ success: true });
}

export async function registerAccount(request: Request, response: Response) {
  const { name, email, password, confirmPassword, code } = readBody(
    request.body,
    ["code", "name", "email", "password", "confirmPassword"],
  );
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Enter a name of 1–100 characters.",
    );
  }
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Enter the six-digit verification code.",
    );
  }
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Use a password of 8–128 characters.",
    );
  }
  if (confirmPassword !== password) {
    throw new ApiError(400, "VALIDATION_ERROR", "Passwords do not match.");
  }

  const user = await register({
    name: name.trim(),
    email: signupEmail(email),
    code,
    password,
  });
  response
    .set("Cache-Control", "no-store")
    .status(201)
    .json({ success: true, data: { user } });
}
