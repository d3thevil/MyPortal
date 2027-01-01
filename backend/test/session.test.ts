import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import session from "express-session";
import { hash } from "argon2";
import { User } from "../src/models/User.js";
import { Task } from "../src/models/Task.js";
import { createApp } from "../src/app.js";

test("login, request-local profile reuse, revocation and logout", async (t) => {
  const origin = "https://example.test";
  const password = "example-test-only";
  const user = new User({
    name: "Test",
    email: "test@example.test",
    createdAt: new Date(),
    passwordHash: await hash(password),
    sessionVersion: 2,
  });
  t.mock.method(User, "findOne", () => ({ select: async () => user }));
  const reads = t.mock.method(User, "findById", () => ({
    select: () => ({ lean: async () => user.toObject() }),
  }));
  const app = createApp(
    session({
      secret: "unit-test-only",
      resave: false,
      saveUninitialized: false,
    }),
    origin,
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(() => {
    server.close();
  });
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const base = `http://127.0.0.1:${address.port}/api/auth`;
  let cookie = "";
  const post = (path: string, body: object, source = origin) =>
    fetch(base + path, {
      method: "POST",
      headers: {
        cookie,
        origin: source,
        "content-type": "application/json",
        "x-myportal-request": "1",
      },
      body: JSON.stringify(body),
    });
  const me = () => fetch(base + "/me", { headers: { cookie } });
  const credentials = { email: user.email, password };
  assert.equal((await me()).status, 401);
  assert.equal(
    (await post("/login", credentials, "https://other.test")).status,
    403,
  );
  assert.equal(
    (await post("/login", { ...credentials, password: "wrong" })).status,
    401,
  );
  const login = await post("/login", credentials);
  assert.equal(login.status, 200);
  assert.equal(login.headers.get("cache-control"), "no-store");
  assert.match(login.headers.get("server-timing") ?? "", /^app;dur=\d+\.\d$/);
  cookie = login.headers.get("set-cookie")!.split(";")[0];
  const account = {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    role: "user",
  };
  assert.deepEqual(await login.json(), {
    success: true,
    data: { authenticated: true, user: account },
  });
  assert.deepEqual(await (await me()).json(), {
    success: true,
    data: { user: account },
  });
  assert.equal(reads.mock.callCount(), 1);
  t.mock.method(Task, "aggregate", async () => [{ _id: "pending", count: 2 }]);
  const recent = t.mock.method(Task, "find", () => {
    throw new Error("unexpected recent task lookup");
  });
  const stats = await fetch(
    `http://127.0.0.1:${address.port}/api/tasks/stats?summary=1`,
    { headers: { cookie } },
  );
  assert.equal(stats.status, 200);
  assert.deepEqual((await stats.json()).data, {
    total: 2,
    pending: 2,
    inProgress: 0,
    completed: 0,
    completionPercentage: 0,
  });
  assert.equal(recent.mock.callCount(), 0);
  user.sessionVersion = 3;
  assert.equal((await me()).status, 401);
  assert.equal((await post("/logout", {})).status, 200);
  user.sessionVersion = 2;
  assert.equal((await me()).status, 401);
});
