import { Schema, model, type Types } from "mongoose";

export const taskStatuses = ["pending", "in_progress", "completed"] as const;
export const taskPriorities = ["low", "medium", "high"] as const;

export interface TaskFields {
  userId: Types.ObjectId;
  title: string;
  description: string;
  status: (typeof taskStatuses)[number];
  priority: (typeof taskPriorities)[number];
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<TaskFields>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, default: "", maxlength: 4000 },
    status: { type: String, enum: taskStatuses, default: "pending" },
    priority: { type: String, enum: taskPriorities, default: "medium" },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

schema.index({ userId: 1, createdAt: -1, _id: -1 });
schema.index({ userId: 1, status: 1 });
schema.index({ userId: 1, priority: 1 });
schema.index({ userId: 1, dueDate: 1, _id: 1 });

export const Task = model("Task", schema);
