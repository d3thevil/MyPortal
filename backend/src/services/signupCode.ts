import { createHmac, randomInt } from "node:crypto";
import { ApiError } from "../middleware/errors.js";
import { SignupCode } from "../models/SignupCode.js";
import { User } from "../models/User.js";

export function signupEmail(value: unknown) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (
    email.length > 254 ||
    !/^[a-z0-9!#$%&'*+/=?^_`{|}~.-]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(
      email,
    ) ||
    email.startsWith(".") ||
    email.includes("..") ||
    email.includes(".@")
  ) {
    throw new ApiError(400, "VALIDATION_ERROR", "Enter a valid email address.");
  }
  return email;
}

function unavailable() {
  return new ApiError(
    503,
    "EMAIL_UNAVAILABLE",
    "Could not send a verification code. Please try again later.",
  );
}

function codeDigest(email: string, code: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw unavailable();
  return createHmac("sha256", secret)
    .update(`signup:${email}:${code}`)
    .digest("hex");
}

export async function sendSignupCode(email: string) {
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  const key = brevoKey || process.env.RESEND_API_KEY?.trim();
  const from = process.env.SIGNUP_EMAIL_FROM?.trim();
  if (!key || !from) throw unavailable();
  if (await User.exists({ email }))
    throw new ApiError(
      409,
      "EMAIL_IN_USE",
      "An account already uses that email address.",
    );
  const code = String(randomInt(1000000)).padStart(6, "0");
  const digest = codeDigest(email, code);
  const now = Date.now();
  try {
    await SignupCode.updateOne(
      { _id: email, resendAt: { $lte: new Date(now) } },
      {
        $set: {
          digest,
          attempts: 0,
          resendAt: new Date(now + 60000),
          expiresAt: new Date(now + 300000),
        },
      },
      { upsert: true },
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    )
      throw new ApiError(
        429,
        "RESEND_LIMIT",
        "Wait 60 seconds between verification emails.",
      );
    throw error;
  }
  try {
    const subject = "Verify your MyPortal email";
    const text = `Your MyPortal signup code is ${code}. It expires in 5 minutes. Do not share it. If you did not request this code, ignore this email.`;
    const url = brevoKey
      ? "https://api.brevo.com/v3/smtp/email"
      : "https://api.resend.com/emails";
    const response = await fetch(url, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        ...(brevoKey
          ? { "api-key": brevoKey }
          : { Authorization: `Bearer ${key}` }),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        brevoKey
          ? {
              sender: { name: "MyPortal", email: from },
              to: [{ email }],
              subject,
              textContent: text,
            }
          : { from, to: [email], subject, text },
      ),
    });
    if (!response.ok) {
      console.warn(
        "Signup email rejected",
        brevoKey ? "Brevo" : "Resend",
        response.status,
      );
      throw unavailable();
    }
  } catch {
    await SignupCode.deleteOne({ _id: email, digest });
    throw unavailable();
  }
}

export async function consumeSignupCode(email: string, code: string) {
  const digest = codeDigest(email, code);
  // Reserve one of five attempts atomically, then allow only one matching deletion.
  const attempt = await SignupCode.findOneAndUpdate(
    { _id: email, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } },
    { $inc: { attempts: 1 } },
  );
  if (attempt && attempt.digest === digest) {
    const result = await SignupCode.deleteOne({
      _id: email,
      digest,
      expiresAt: { $gt: new Date() },
    });
    if (result.deletedCount === 1) return;
  }
  throw new ApiError(
    400,
    "INVALID_CODE",
    "Code incorrect, expired or out of attempts. Check your email or request a new code.",
  );
}
