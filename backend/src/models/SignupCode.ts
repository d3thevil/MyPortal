import { Schema, model } from "mongoose";

// Use the normalized email as the unique key, including during concurrent sends.
export const SignupCode = model(
  "SignupCode",
  new Schema({
    _id: { type: String, required: true },
    digest: { type: String, required: true },
    attempts: { type: Number, required: true },
    resendAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  }),
);
