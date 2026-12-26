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

type TaskList = { tasks: Task[]; total: number };
const ttl = 30_000;
const statsCache = new Map<string, CacheEntry<TaskStats>>();
const listCache = new Map<string, CacheEntry<TaskList>>();
type CacheEntry<T> = { promise: Promise<T>; expires: number };

function cached<T>(
  cache: Map<string, CacheEntry<T>>,
  key: string,
  load: () => Promise<T>,
) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.promise;
  cache.delete(key);
  const entry: CacheEntry<T> = {
    expires: Infinity,
    promise: load().then(
      (data) => {
        entry.expires = Date.now() + ttl;
        return data;
      },
      (error: unknown) => {
        if (cache.get(key) === entry) cache.delete(key);
        throw error;
      },
    ),
  };
  cache.set(key, entry);
  if (cache.size > 30) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  return entry.promise;
}

export function clearTaskCache() {
  statsCache.clear();
  listCache.clear();
}

export function getTaskStats() {
  return cached(statsCache, "overview", fetchTaskStats);
}

async function fetchTaskStats() {
  const response = await api.get<{ data: TaskStats }>("/tasks/stats");
  return response.data.data;
}

export function listTasks(query: string) {
  return cached(listCache, query, () => fetchTasks(query));
}

async function fetchTasks(query: string) {
  const response = await api.get<{ data: TaskList }>("/tasks", {
    params: new URLSearchParams(query),
  });
  return response.data.data;
}

export async function saveTask(input: TaskInput, id?: string) {
  if (id) await api.patch(`/tasks/${id}`, input);
  else await api.post("/tasks", input);
  clearTaskCache();
}

export async function removeTask(id: string) {
  await api.delete(`/tasks/${id}`);
  clearTaskCache();
}

export async function setTaskStatus(id: string, status: Task["status"]) {
  await api.patch(`/tasks/${id}`, { status });
  clearTaskCache();
}
