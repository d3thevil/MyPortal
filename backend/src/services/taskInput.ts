import { readBody } from "../controllers/auth.js";
import { ApiError } from "../middleware/errors.js";
import {
  taskPriorities,
  taskStatuses,
  type TaskFields,
} from "../models/Task.js";

export function invalid(message: string): never {
  throw new ApiError(400, "VALIDATION_ERROR", message);
}

function choice<T extends string>(
  value: unknown,
  choices: readonly T[],
  field: string,
): T {
  const match = choices.find((candidate) => candidate === value);
  return match ?? invalid(`Invalid ${field}.`);
}

export function taskInput(body: unknown, create: boolean) {
  const fields = readBody(body, [
    "title",
    "description",
    "status",
    "priority",
    "dueDate",
  ]);
  const result: Partial<
    Pick<
      TaskFields,
      "title" | "description" | "status" | "priority" | "dueDate"
    >
  > = {};
  if (!create && Object.keys(fields).length === 0)
    invalid("Send at least one field to update.");
  if (create || "title" in fields) {
    const title = typeof fields.title === "string" ? fields.title.trim() : "";
    if (!title || title.length > 150)
      invalid("Enter a title of 1–150 characters.");
    result.title = title;
  }
  if ("description" in fields) {
    if (
      typeof fields.description !== "string" ||
      fields.description.length > 4000
    )
      invalid("Use up to 4000 characters for the description.");
    result.description = fields.description.trim();
  }
  if ("status" in fields)
    result.status = choice(fields.status, taskStatuses, "status");
  if ("priority" in fields)
    result.priority = choice(fields.priority, taskPriorities, "priority");
  if ("dueDate" in fields) {
    if (fields.dueDate === null) result.dueDate = null;
    else {
      const value = fields.dueDate;
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
        invalid("Use YYYY-MM-DD or null for the due date.");
      const date = new Date(`${value}T00:00:00.000Z`);
      if (
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
      )
        invalid("Choose a valid due date.");
      result.dueDate = date;
    }
  }
  return result;
}

function integer(value: unknown, fallback: number, max: number, field: string) {
  if (value === undefined) return fallback;
  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value) ||
    Number(value) > max
  )
    invalid(`Invalid ${field}.`);
  return Number(value);
}

export function taskQuery(query: Record<string, unknown>) {
  if (
    Object.keys(query).some(
      (key) =>
        ![
          "search",
          "status",
          "priority",
          "sortBy",
          "order",
          "page",
          "limit",
        ].includes(key),
    )
  )
    invalid("Unknown task query parameter.");
  const search = query.search === undefined ? "" : query.search;
  if (
    typeof search !== "string" ||
    search.length > 100 ||
    search.includes("\0")
  )
    invalid("Search must be at most 100 characters.");
  return {
    search: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    status:
      query.status === undefined
        ? undefined
        : choice(query.status, taskStatuses, "status"),
    priority:
      query.priority === undefined
        ? undefined
        : choice(query.priority, taskPriorities, "priority"),
    sortBy: choice(
      query.sortBy ?? "createdAt",
      ["createdAt", "dueDate", "priority"] as const,
      "sort field",
    ),
    order: choice(
      query.order ?? "desc",
      ["asc", "desc"] as const,
      "sort order",
    ),
    page: integer(query.page, 1, 10000, "page"),
    limit: integer(query.limit, 20, 100, "limit"),
  };
}
