import mongoose from "mongoose";
import { LedgerEntry, MonthlyPlan } from "../models/Expense.js";
import { User } from "../models/User.js";
import { SignupCode } from "../models/SignupCode.js";
import { Order, Product } from "../models/Shop.js";

export async function connectDatabase(uri: string): Promise<void> {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    autoIndex: true,
  });
  await Promise.all([
    User.init(),
    SignupCode.init(),
    Product.init(),
    Order.init(),
    LedgerEntry.init(),
    MonthlyPlan.init(),
  ]);
}

export async function isDatabaseAvailable(): Promise<boolean> {
  const { db, readyState } = mongoose.connection;
  if (readyState !== 1 || !db) return false;

  try {
    await db.command({ ping: 1 }, { timeoutMS: 2000 });
    return true;
  } catch {
    return false;
  }
}
