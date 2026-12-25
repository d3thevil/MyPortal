import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { parseEntry } from "../src/routes/expenses.js";
import { createApp } from "../src/app.js";
import { User } from "../src/models/User.js";
import { MonthlyPlan, LedgerEntry } from "../src/models/Expense.js";
const row = {
  title: "Lunch",
  date: "2024-02-29",
  amount: 1055,
  category: "Food",
  kind: "expense",
  currency: "INR",
};
test("transactions require valid dates, categories and integer minor units", () => {
  assert.deepEqual(parseEntry({ ...row, userId: "ignored" }), row);
  for (const bad of [
    { date: "2025-02-29" },
    { kind: "income" },
    { amount: 0 },
    { amount: -1 },
    { amount: 0.1 },
    { amount: "100" },
    { currency: "XXX" },
    { title: " " },
  ])
    assert.throws(() => parseEntry({ ...row, ...bad }));
});
const uri = process.env.EXPENSE_TEST_URI;
test(
  "monthly data, plans and updates belong to the signed-in user",
  { skip: !uri },
  async (t) => {
    await mongoose.connect(uri!, { dbName: `expense_test_${randomUUID()}` });
    t.after(async () => {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    });
    await Promise.all([MonthlyPlan.init(), LedgerEntry.init()]);
    const users = await User.create(
      [1, 2].map((i) => ({
        name: "Tester",
        email: `user${i}@example.org`,
        passwordHash: "unused",
      })),
    );
    const origin = "http://localhost:3149";
    const app = createApp((req, _res, next) => {
      Object.assign(req, {
        session: { userId: users[Number(req.header("test-account"))]?.id },
      });
      next();
    }, origin);
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => server.once("listening", resolve));
    t.after(() => {
      server.close();
    });
    const addr = server.address();
    assert(addr && typeof addr === "object");
    const call = (
      account: number,
      method: string,
      path: string,
      body?: unknown,
    ) =>
      fetch(`http://127.0.0.1:${addr.port}/api/expenses${path}`, {
        method,
        headers: {
          origin,
          "content-type": "application/json",
          "x-myportal-request": "1",
          "test-account": String(account),
        },
        body: JSON.stringify(body),
      });
    const read = async (account: number, currency = "INR", month = "2024-02") =>
      (
        await (
          await call(account, "GET", `?month=${month}&currency=${currency}`)
        ).json()
      ).data;
    assert.equal((await call(2, "GET", "")).status, 401);
    const created = await call(0, "POST", "", row);
    assert.equal(created.status, 201);
    const path = "/" + (await created.json()).data.id;
    assert.equal(
      (
        await call(0, "PUT", "/plan", {
          month: "2024-02",
          currency: "INR",
          budget: 3000,
          goal: 400,
        })
      ).status,
      204,
    );
    assert.equal((await read(0)).plan.goal, 400);
    assert.equal((await read(1)).plan.goal, 0);
    assert.equal((await read(1)).entries.length, 0);
    assert.equal((await read(0, "USD")).entries.length, 0);
    assert.equal((await read(0, "INR", "2024-03")).entries.length, 0);
    assert.equal((await call(1, "PUT", path, row)).status, 404);
    assert.equal((await call(1, "DELETE", path, {})).status, 404);
    assert.equal(
      (await call(0, "PUT", path, { ...row, amount: 220 })).status,
      204,
    );
    assert.equal((await read(0)).entries[0].amount, 220);
    assert.equal((await call(0, "DELETE", path, {})).status, 204);
    assert.equal((await read(0)).entries.length, 0);
  },
);
