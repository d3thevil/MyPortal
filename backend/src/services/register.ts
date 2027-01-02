import { argon2id, hash } from "argon2";
import { ApiError } from "../middleware/errors.js";
import { User } from "../models/User.js";
import { consumeSignupCode } from "./signupCode.js";

export interface RegistrationInput {
  name: string;
  email: string;
  password: string;
  code: string;
}

export async function register({
  name,
  email,
  password,
  code,
}: RegistrationInput) {
  await consumeSignupCode(email, code);
  const passwordHash = await hash(password, { type: argon2id });
  try {
    const user = await User.create({ name, email, passwordHash });
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new ApiError(
        409,
        "EMAIL_IN_USE",
        "An account already uses that email address.",
      );
    }
    throw error;
  }
}
