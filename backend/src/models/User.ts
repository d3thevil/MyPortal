import { Schema, model } from "mongoose";

export interface UserFields {
  name: string;
  email: string;
  passwordHash: string;
  sessionVersion?: number;
  role?: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserFields>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    sessionVersion: { type: Number, default: 0, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, result) {
        const publicFields: Omit<typeof result, "passwordHash"> & {
          passwordHash?: string;
        } = result;
        delete publicFields.passwordHash;
        Reflect.deleteProperty(publicFields, "sessionVersion");
        return publicFields;
      },
    },
  },
);

export const User = model("User", userSchema);
