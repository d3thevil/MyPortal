import { Schema, model, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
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
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, result) {
        const publicFields: Omit<typeof result, "passwordHash"> & {
          passwordHash?: string;
        } = result;
        delete publicFields.passwordHash;
        return publicFields;
      },
    },
  },
);

export type UserFields = InferSchemaType<typeof userSchema>;
export const User = model("User", userSchema);
