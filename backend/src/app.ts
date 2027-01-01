import { keynest } from "./routes/keynest.js";
import express, { type RequestHandler } from "express";
import helmet from "helmet";
import { handleError, notFound } from "./middleware/errors.js";
import { healthRouter } from "./routes/health.js";
import { createAuthRouter } from "./routes/auth.js";
import { createProfileRouter } from "./routes/profile.js";
import { createTaskRouter } from "./routes/tasks.js";
import { createShopRouter } from "./routes/shop.js";
import { createExpenseRouter } from "./routes/expenses.js";

export function createApp(sessions: RequestHandler, origin: string) {
  const app = express();
  app.disable("x-powered-by");
  const production = process.env.NODE_ENV === "production";
  if (production) app.set("trust proxy", 1);
  app.use(
    helmet({
      strictTransportSecurity: production,
      contentSecurityPolicy: {
        directives: { upgradeInsecureRequests: production ? [] : null },
      },
    }),
  );

  app.use("/api", (_req, res, next) => {
    const start = performance.now();
    const json = res.json;
    res.json = function (body) {
      this.set(
        "Server-Timing",
        `app;dur=${(performance.now() - start).toFixed(1)}`,
      );
      return json.call(this, body);
    };
    next();
  });
  app.use("/api", healthRouter);
  app.use("/api/auth", createAuthRouter(sessions, origin));
  app.use("/api/users/me", createProfileRouter(sessions, origin));
  app.use("/api/tasks", createTaskRouter(sessions, origin));
  app.use("/api/shop", createShopRouter(sessions, origin));
  app.use("/api/expenses", createExpenseRouter(sessions, origin));
  app.use("/api/keynest", keynest(sessions, origin));
  app.use(notFound);
  app.use(handleError);
  return app;
}
