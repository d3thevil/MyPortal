import test from "node:test";
import assert from "node:assert/strict";
import { SignupCode } from "../src/models/SignupCode.js";
import { User } from "../src/models/User.js";
import { registerAccount } from "../src/controllers/auth.js";
import { register } from "../src/services/register.js";
import {
  consumeSignupCode,
  sendSignupCode,
  signupEmail,
} from "../src/services/signupCode.js";

test("registration rejects missing codes and invalid recipients", async () => {
  const body = {
    email: "user@example.test",
    name: "Test",
    password: "test-only",
    confirmPassword: "test-only",
  };
  await assert.rejects(registerAccount({ body } as never, {} as never), {
    status: 400,
  });
  assert.throws(() => signupEmail("first@example.test,second@example.test"));
  assert.equal(signupEmail(" User@Example.Test "), body.email);
});

test("signup delivery, cooldown, attempt limit, expiry and single-use registration", async (t) => {
  const email = "user@example.test";
  const original = process.env;
  process.env = {
    ...original,
    SESSION_SECRET: "s".repeat(32),
    RESEND_API_KEY: "test",
    SIGNUP_EMAIL_FROM: "signup@example.test",
  };
  t.after(() => {
    process.env = original;
  });
  let row:
    | { digest: string; attempts: number; expiresAt: Date; resendAt: Date }
    | undefined;
  let code = "";
  let delivery = true;
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, options: RequestInit) => {
      const message = JSON.parse(String(options.body));
      assert.deepEqual(message.to, [email]);
      code = message.text.match(/\d{6}/)[0];
      return { ok: delivery };
    },
  );
  t.mock.method(User, "exists", async () => null);
  const created = t.mock.method(User, "create", async () => ({
    _id: "1",
    name: "Test",
    email,
    createdAt: new Date(),
  }));
  t.mock.method(SignupCode, "updateOne", async (filter, update) => {
    if (row && row.resendAt > filter.resendAt.$lte) throw { code: 11000 };
    row = update.$set;
  });
  t.mock.method(SignupCode, "findOneAndUpdate", async (filter) => {
    if (
      !row ||
      filter._id !== email ||
      row.attempts >= filter.attempts.$lt ||
      row.expiresAt <= filter.expiresAt.$gt
    )
      return null;
    row.attempts++;
    return { ...row };
  });
  t.mock.method(SignupCode, "deleteOne", async (filter) => {
    if (row?.digest !== filter.digest) return { deletedCount: 0 };
    row = undefined;
    return { deletedCount: 1 };
  });
  const details = { email, name: "Test", password: "test-only" };
  await sendSignupCode(email);
  assert.equal(row?.digest.length, 64);
  assert.ok(row && row.expiresAt.getTime() - row.resendAt.getTime() === 240000);
  await assert.rejects(sendSignupCode(email), { status: 429 });
  await assert.rejects(consumeSignupCode("other@example.test", code), {
    status: 400,
  });
  const wrong = code === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i++)
    await assert.rejects(consumeSignupCode(email, wrong), { status: 400 });
  await assert.rejects(register({ ...details, code }), { status: 400 });
  row.resendAt = new Date(0);
  await sendSignupCode(email);
  row.expiresAt = new Date(0);
  await assert.rejects(register({ ...details, code }), { status: 400 });
  assert.equal(created.mock.callCount(), 0);
  row.resendAt = new Date(0);
  await sendSignupCode(email);
  const results = await Promise.allSettled([
    register({ ...details, code }),
    register({ ...details, code }),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(created.mock.callCount(), 1);
  await assert.rejects(register({ ...details, code }), { status: 400 });
  delivery = false;
  await assert.rejects(sendSignupCode(email), { status: 503 });
  assert.equal(row, undefined);
});
