import { Router, json, type RequestHandler } from "express";
import { protectAuthWrites, requireAuth } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";
import {
  LedgerEntry,
  MonthlyPlan,
  categories,
  currencies,
} from "../models/Expense.js";

function invalid(message: string): never {
  throw new ApiError(400, "INVALID_EXPENSE", message);
}
function period(month: unknown, currency: unknown) {
  if (
    typeof month !== "string" ||
    !/^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(month)
  )
    invalid("Choose a month from 1900 to 2099.");
  if (typeof currency !== "string" || !currencies.includes(currency))
    invalid("Unsupported currency.");
  return { month, currency };
}
function amount(n: unknown, min = 0) {
  if (
    typeof n !== "number" ||
    !Number.isSafeInteger(n) ||
    n < min ||
    n > 99999999999
  )
    invalid("Invalid amount.");
  return n;
}
export function parseEntry(input: unknown) {
  if (!input || typeof input !== "object") invalid("Missing transaction.");
  const {
    date,
    kind,
    title,
    category,
    currency,
    amount: value,
  } = input as Record<string, unknown>;
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    invalid("Invalid date.");
  const p = period(date.slice(0, 7), currency);
  if (typeof title !== "string" || !title.trim() || title.length > 100)
    invalid("Enter a title up to 100 characters.");
  if (kind !== "income" && kind !== "expense")
    invalid("Invalid transaction type.");
  if (typeof category !== "string" || !categories[kind].includes(category))
    invalid("Invalid category.");
  return {
    date,
    kind,
    title: title.trim(),
    category,
    currency: p.currency,
    amount: amount(value, 1),
  };
}
function owned(id: unknown, userId: string | undefined) {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id))
    invalid("Invalid transaction ID.");
  return { _id: id, userId };
}
function missing() {
  throw new ApiError(404, "ENTRY_NOT_FOUND", "Transaction not found.");
}
export function createExpenseRouter(sessions: RequestHandler, origin: string) {
  const router = Router();
  router.use(
    protectAuthWrites(origin),
    sessions,
    requireAuth,
    json({ limit: "4kb", inflate: false }),
  );
  router.get("/", async (req, res) => {
    const { year } = req.query;
    if (
      year !== undefined &&
      (typeof year !== "string" ||
        !/^(19|20)\d{2}$/.test(year) ||
        req.query.month !== undefined)
    )
      invalid("Choose either a month or a year from 1900 to 2099.");
    const { month, currency } = period(
      year ? `${year}-01` : req.query.month,
      req.query.currency,
    );
    const last = year ? `${year}-12` : month;
    const scope = { userId: req.session.userId, currency };
    const [entries, plans] = await Promise.all([
      LedgerEntry.find({
        ...scope,
        date: { $gte: month + "-01", $lte: last + "-31" },
      })
        .select("-userId -createdAt -updatedAt")
        .sort({ date: -1, _id: -1 })
        .lean(),
      MonthlyPlan.find({ ...scope, month: { $gte: month, $lte: last } })
        .select("month budget goal -_id")
        .lean(),
    ]);
    res.json({
      success: true,
      data: year
        ? { entries, plans, categories }
        : {
            entries,
            plan: { budget: plans[0]?.budget ?? 0, goal: plans[0]?.goal ?? 0 },
            categories,
          },
    });
  });
  router.put("/plan", async (req, res) => {
    const b = req.body ?? {};
    const scope = {
      ...period(b.month, b.currency),
      userId: req.session.userId,
    };
    await MonthlyPlan.updateOne(
      scope,
      { $set: { budget: amount(b.budget), goal: amount(b.goal) } },
      { upsert: true, runValidators: true },
    );
    res.sendStatus(204);
  });
  router.post("/", async (req, res) => {
    const row = await LedgerEntry.create({
      ...parseEntry(req.body),
      userId: req.session.userId,
    });
    res.status(201).json({ success: true, data: { id: row.id } });
  });
  router.put("/:id", async (req, res) => {
    const result = await LedgerEntry.updateOne(
      owned(req.params.id, req.session.userId),
      { $set: parseEntry(req.body) },
      { runValidators: true },
    );
    if (!result.matchedCount) missing();
    res.sendStatus(204);
  });
  router.delete("/:id", async (req, res) => {
    const result = await LedgerEntry.deleteOne(
      owned(req.params.id, req.session.userId),
    );
    if (!result.deletedCount) missing();
    res.sendStatus(204);
  });
  return router;
}
