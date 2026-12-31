import { Router, json, type RequestHandler } from "express";
import { Schema, model, Types } from "mongoose";
import {
  randomBytes,
  createCipheriv,
  createDecipheriv,
  createHmac,
  createHash,
} from "node:crypto";
import argon2 from "argon2";
import { requireAuth, protectAuthWrites } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";

const Vault = model(
  "KeynestVault",
  new Schema({
    _id: String,
    hash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    reset: { type: Number, default: 0 },
    grant: String,
    expires: Number,
  }),
);
const Entry = model(
  "KeynestEntry",
  new Schema({
    owner: { type: String, index: true, required: true },
    payload: { type: Buffer, required: true },
  }),
);
function fail(status: number, message: string): never {
  throw new ApiError(status, "KEYNEST_" + status, message);
}
function derive(owner: string, purpose: string) {
  const key = process.env.KEYNEST_KEY;
  if (!key || !/^[a-f0-9]{64}$/i.test(key))
    fail(503, "KeyNest encryption key is not configured.");
  return createHmac("sha256", Buffer.from(key, "hex"))
    .update(`${owner}:${purpose}`)
    .digest();
}
function encrypt(owner: string, id: string, body: Record<string, unknown>) {
  const fields: Record<string, string> = {};
  for (const [name, max] of Object.entries({
    title: 100,
    username: 320,
    password: 1024,
    url: 2048,
    description: 3000,
  })) {
    const value = body?.[name] ?? "";
    if (typeof value !== "string" || value.length > max)
      fail(400, `Invalid ${name} (maximum ${max} characters).`);
    fields[name] = name === "password" ? value : value.trim();
  }
  if (!fields.title || !fields.username || !fields.password)
    fail(400, "Enter a name, login ID and password.");
  if (
    fields.url &&
    (!URL.canParse(fields.url) || !/^https?:\/\//i.test(fields.url))
  )
    fail(400, "Use an http:// or https:// URL.");
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", derive(owner, "entries"), iv);
  cipher.setAAD(Buffer.from(id));
  const data = Buffer.concat([
    cipher.update(JSON.stringify(fields)),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]);
}
function decrypt(owner: string, id: string, data: Buffer) {
  const cipher = createDecipheriv(
    "aes-256-gcm",
    derive(owner, "entries"),
    data.subarray(0, 12),
  );
  cipher.setAAD(Buffer.from(id));
  cipher.setAuthTag(data.subarray(12, 28));
  return {
    id,
    ...JSON.parse(
      Buffer.concat([
        cipher.update(data.subarray(28)),
        cipher.final(),
      ]).toString(),
    ),
  };
}
function digest(session: string, token: string) {
  return createHash("sha256")
    .update(session + ":" + token)
    .digest("hex");
}
export function keynest(sessions: RequestHandler, origin: string) {
  const r = Router();
  r.use(
    protectAuthWrites(origin),
    sessions,
    requireAuth,
    json({ limit: "48kb" }),
  );
  r.get("/", async (req, res) => {
    res.json({
      configured: !!(await Vault.exists({ _id: req.session.userId })),
    });
  });
  r.post(["/setup", "/unlock"], async (req, res) => {
    const owner = req.session.userId!,
      pin = req.body?.pin;
    if (typeof pin !== "string" || !/^\d{4}$/.test(pin))
      fail(400, "Enter a four-digit PIN.");
    const secret = derive(owner, "pin:" + pin);
    if (req.path === "/setup") {
      if (req.body.confirm !== pin) fail(400, "PINs must match.");
      if (await Vault.exists({ _id: owner }))
        fail(409, "PIN already set. Reload to unlock.");
      try {
        await Vault.create({
          _id: owner,
          hash: await argon2.hash(secret, { type: argon2.argon2id }),
        });
      } catch (e) {
        if (e && typeof e === "object" && "code" in e && e.code === 11000)
          fail(409, "PIN already set.");
        throw e;
      }
    } else {
      // Reserve a guess atomically before the expensive verification, across sessions.
      const now = Date.now();
      await Vault.updateOne(
        { _id: owner, reset: { $lte: now } },
        { $set: { attempts: 0, reset: now + 900000 } },
      );
      const vault = await Vault.findOneAndUpdate(
        { _id: owner, attempts: { $lt: 5 } },
        { $inc: { attempts: 1 } },
      );
      if (!vault) fail(429, "Too many attempts. Try again in 15 minutes.");
      if (!(await argon2.verify(vault.hash, secret)))
        fail(403, "Incorrect PIN.");
    }
    const token = randomBytes(32).toString("hex");
    const entries = (await Entry.find({ owner }).sort({ _id: -1 })).map((e) =>
      decrypt(owner, e.id, e.payload),
    );
    await Vault.updateOne(
      { _id: owner },
      {
        $set: {
          attempts: 0,
          reset: 0,
          grant: digest(req.sessionID, token),
          expires: Date.now() + 300000,
        },
      },
    );
    res.json({ entries, token });
  });
  r.use(async (req, res, next) => {
    const filter = {
      _id: req.session.userId,
      grant: digest(req.sessionID, req.get("x-keynest") ?? ""),
      expires: { $gt: Date.now() },
    };
    if (req.path === "/lock" && req.method === "POST") {
      await Vault.updateOne(filter, { $unset: { grant: 1, expires: 1 } });
      res.sendStatus(204);
      return;
    }
    if (!(await Vault.exists(filter)))
      fail(403, "Vault locked. Enter your PIN again.");
    next();
  });
  r.post("/entries", async (req, res) => {
    const owner = req.session.userId!,
      id = new Types.ObjectId().toString();
    await Entry.create({
      _id: id,
      owner,
      payload: encrypt(owner, id, req.body),
    });
    res.status(201).json({ id });
  });
  r.route("/entries/:id")
    .all((req, res, next) => {
      if (!/^[a-f0-9]{24}$/.test(req.params.id)) fail(400, "Invalid login ID.");
      next();
    })
    .put(async (req, res) => {
      const owner = req.session.userId!,
        id = req.params.id;
      if (
        !(
          await Entry.updateOne(
            { _id: id, owner },
            { $set: { payload: encrypt(owner, id, req.body) } },
          )
        ).matchedCount
      )
        fail(404, "Login not found.");
      res.sendStatus(204);
    })
    .delete(async (req, res) => {
      if (
        !(
          await Entry.deleteOne({
            _id: req.params.id,
            owner: req.session.userId,
          })
        ).deletedCount
      )
        fail(404, "Login not found.");
      res.sendStatus(204);
    });
  return r;
}
