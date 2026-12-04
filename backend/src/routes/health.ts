import { Router } from "express";
import { isDatabaseAvailable } from "../config/database.js";
import { ApiError } from "../middleware/errors.js";

export const healthRouter = Router();

healthRouter.get("/health", async (_request, response) => {
  if (!(await isDatabaseAvailable())) {
    throw new ApiError(503, "DATABASE_UNAVAILABLE", "Database is unavailable.");
  }
  response.set("Cache-Control", "no-store");
  response.json({
    success: true,
    data: { status: "ok", database: "connected" },
  });
});
