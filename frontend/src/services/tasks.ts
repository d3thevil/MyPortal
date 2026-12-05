import { api } from "./auth";

export const statuses = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
} as const;
export const priorities = {
  low: "Low",
  medium: "Medium",
  high: "High",
} as const;

export interface TaskInput {
  title: string;
  description: string;
  status: keyof typeof statuses;
  priority: keyof typeof priorities;
  dueDate: string | null;
}

export interface Task extends TaskInput {
  _id: string;
  createdAt: string;
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  completionPercentage: number;
  recentTasks: Task[];
}

export async function getTaskStats(signal: AbortSignal) {
  const response = await api.get<{ data: TaskStats }>("/tasks/stats", {
    signal,
  });
  return response.data.data;
}

export async function listTasks(params: URLSearchParams, signal: AbortSignal) {
  const response = await api.get<{ data: { tasks: Task[]; total: number } }>(
    "/tasks",
    { params, signal },
  );
  return response.data.data;
}

export async function saveTask(input: TaskInput, id?: string) {
  if (id) await api.patch(`/tasks/${id}`, input);
  else await api.post("/tasks", input);
}

export async function removeTask(id: string) {
  await api.delete(`/tasks/${id}`);
}
