import mongoose from "mongoose";
import { createApp } from "./app.js";
import { createSessionMiddleware } from "./config/session.js";
import { connectDatabase } from "./config/database.js";
import { getMongoUri, getPort } from "./config/env.js";

async function start() {
  const port = getPort();
  const uri = getMongoUri();
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error(
      "Set SESSION_SECRET in backend/.env (at least 32 characters).",
    );
  const production = process.env.NODE_ENV === "production";
  const origin =
    process.env.APP_ORIGIN ?? (production ? "" : "http://localhost:3000");
  if (
    !URL.canParse(origin) ||
    new URL(origin).origin !== origin ||
    !/^https?:\/\//.test(origin) ||
    (production && !origin.startsWith("https://"))
  )
    throw new Error(
      "Set APP_ORIGIN to the exact frontend origin without a trailing slash (HTTPS in production).",
    );

  try {
    await connectDatabase(uri);
  } catch {
    throw new Error(
      "MongoDB startup failed. Check the URI, database user permissions, network access, and any index conflicts.",
    );
  }
  console.log("MongoDB connected; user index ready.");
  const app = createApp(createSessionMiddleware(secret), origin);

  await new Promise<void>((resolve, reject) => {
    const server = app.listen(port, (error) => {
      if (error)
        reject(
          new Error(
            `Could not listen on port ${port}. Check whether it is in use.`,
          ),
        );
      else resolve();
    });
    server.once("close", () => {
      void mongoose
        .disconnect()
        .catch(() => console.error("MongoDB disconnect failed."));
    });
    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      process.once(signal, () => server.close());
    }
  });
  console.log(`MyPortal API listening on port ${port}`);
}

void start().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : "API startup failed.");
  process.exitCode = 1;
  await mongoose
    .disconnect()
    .catch(() => console.error("MongoDB disconnect failed."));
});
