import { Schema, model } from "mongoose";

export const currencies = ["INR", "USD", "EUR", "GBP"];
export const categories = {
  expense: [
    "Food",
    "Housing",
    "Travel",
    "Shopping",
    "Bills",
    "Health",
    "Subscriptions",
    "Other",
  ],
  income: ["Salary", "Freelance", "Refund", "Other"],
};
const owner = {
  type: Schema.Types.ObjectId,
  ref: "User",
  required: true,
  immutable: true,
};
const currency = { type: String, enum: currencies, required: true };
const money = {
  type: Number,
  min: 0,
  max: 99999999999,
  validate: Number.isSafeInteger,
  required: true,
};
const entry = new Schema(
  {
    userId: owner,
    currency,
    date: { type: String, required: true },
    title: { type: String, required: true, maxlength: 100 },
    kind: { type: String, enum: Object.keys(categories), required: true },
    category: { type: String, required: true },
    amount: { ...money, min: 1 },
  },
  { timestamps: true, versionKey: false },
);
entry.index({ userId: 1, currency: 1, date: -1, _id: -1 });
const plan = new Schema(
  {
    userId: owner,
    currency,
    month: { type: String, required: true },
    budget: money,
    goal: money,
  },
  { versionKey: false },
);
plan.index({ userId: 1, currency: 1, month: 1 }, { unique: true });
export const LedgerEntry = model("LedgerEntry", entry);
export const MonthlyPlan = model("MonthlyPlan", plan);
