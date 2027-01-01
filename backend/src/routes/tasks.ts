import { json, Router, type RequestHandler } from "express";
import { Types } from "mongoose";
import { protectAuthWrites, requireAuth } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";
import { Task } from "../models/Task.js";
import { invalid, taskInput, taskQuery } from "../services/taskInput.js";

function taskId(id: unknown) {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id))
    invalid("Invalid task ID.");
  return new Types.ObjectId(id);
}

function missing(): never {
  throw new ApiError(404, "TASK_NOT_FOUND", "Task not found.");
}

export function createTaskRouter(sessions: RequestHandler, origin: string) {
  const router = Router();
  const parseJson = json({ limit: "32kb", inflate: false });
  const requireJson: RequestHandler = (req, _res, next) => {
    if (!req.is("application/json"))
      throw new ApiError(
        415,
        "UNSUPPORTED_MEDIA_TYPE",
        "Send an application/json body.",
      );
    next();
  };
  router.use(protectAuthWrites(origin, false), sessions, requireAuth);

  router.post("/", requireJson, parseJson, async (req, res) => {
    const task = await Task.create({
      ...taskInput(req.body, true),
      userId: req.session.userId,
    });
    res.status(201).json({ success: true, data: { task } });
  });

  router.get("/", async (req, res) => {
    const query = taskQuery(req.query);
    const filter = {
      userId: new Types.ObjectId(req.session.userId),
      ...(query.status && { status: query.status }),
      ...(query.priority && { priority: query.priority }),
      ...(query.search && {
        $or: [
          { title: { $regex: query.search, $options: "i" } },
          { description: { $regex: query.search, $options: "i" } },
        ],
      }),
    };
    const direction = query.order === "asc" ? 1 : -1;
    const tasks = Task.aggregate([
      { $match: filter },
      ...(query.sortBy === "priority"
        ? [
            {
              $set: {
                sortRank: {
                  $indexOfArray: [["low", "medium", "high"], "$priority"],
                },
              },
            },
          ]
        : []),
      ...(query.sortBy === "dueDate"
        ? [{ $set: { undated: { $eq: ["$dueDate", null] } } }]
        : []),
      {
        $sort: {
          ...(query.sortBy === "dueDate" ? { undated: 1 } : {}),
          [query.sortBy === "priority" ? "sortRank" : query.sortBy]: direction,
          _id: direction,
        },
      },
      { $skip: (query.page - 1) * query.limit },
      { $limit: query.limit },
      {
        $project: {
          title: 1,
          description: 1,
          status: 1,
          priority: 1,
          dueDate: 1,
          createdAt: 1,
        },
      },
    ]);
    const [items, total] = await Promise.all([
      tasks.exec(),
      Task.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: { tasks: items, total, page: query.page, limit: query.limit },
    });
  });

  router.get("/stats", async (req, res) => {
    const userId = new Types.ObjectId(req.session.userId);
    const [counts, recentTasks] = await Promise.all([
      Task.aggregate<{ _id: string; count: number }>([
        { $match: { userId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      req.query.summary === "1"
        ? undefined
        : Task.find({ userId })
            .sort({ createdAt: -1, _id: -1 })
            .limit(5)
            .lean(),
    ]);
    const count = (status: string) =>
      counts.find((entry) => entry._id === status)?.count ?? 0;
    const pending = count("pending"),
      inProgress = count("in_progress"),
      completed = count("completed");
    const total = pending + inProgress + completed;
    res.json({
      success: true,
      data: {
        total,
        pending,
        inProgress,
        completed,
        completionPercentage: total ? Math.round((completed * 100) / total) : 0,
        recentTasks,
      },
    });
  });

  router.get("/:id", async (req, res) => {
    const task = await Task.findOne({
      _id: taskId(req.params.id),
      userId: req.session.userId,
    }).lean();
    if (!task) missing();
    res.json({ success: true, data: { task } });
  });

  router.patch("/:id", requireJson, parseJson, async (req, res) => {
    const task = await Task.findOneAndUpdate(
      { _id: taskId(req.params.id), userId: req.session.userId },
      { $set: taskInput(req.body, false) },
      { returnDocument: "after", runValidators: true },
    ).lean();
    if (!task) missing();
    res.json({ success: true, data: { task } });
  });

  router.delete("/:id", async (req, res) => {
    const result = await Task.deleteOne({
      _id: taskId(req.params.id),
      userId: req.session.userId,
    });
    if (!result.deletedCount) missing();
    res.status(204).end();
  });
  return router;
}
