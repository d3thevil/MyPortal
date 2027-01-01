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
}

type TaskList = { tasks: Task[]; total: number };
const ttl = 30_000;
const statsCache = new Map<string, CacheEntry<TaskStats>>();
const listCache = new Map<string, CacheEntry<TaskList>>();
type CacheEntry<T> = {
  promise: Promise<T>;
  expires: number;
  controller: AbortController;
  readers: number;
};

function subscribe<T>(entry: CacheEntry<T>, signal: AbortSignal) {
  if (entry.expires !== Infinity) return entry.promise;
  entry.readers++;
  const release = () => {
    if (--entry.readers === 0 && entry.expires === Infinity)
      entry.controller.abort();
  };
  signal.addEventListener("abort", release, { once: true });
  return entry.promise.finally(() =>
    signal.removeEventListener("abort", release),
  );
}

function cached<T>(
  cache: Map<string, CacheEntry<T>>,
  key: string,
  signal: AbortSignal,
  load: (signal: AbortSignal) => Promise<T>,
) {
  if (signal.aborted) return Promise.reject(signal.reason);
  const hit = cache.get(key);
  if (hit && !hit.controller.signal.aborted && hit.expires > Date.now()) {
    cache.delete(key);
    cache.set(key, hit);
    return subscribe(hit, signal);
  }
  cache.delete(key);
  const controller = new AbortController();
  const entry: CacheEntry<T> = {
    controller,
    readers: 0,
    expires: Infinity,
    promise: load(controller.signal).then(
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
  return subscribe(entry, signal);
}

export function clearTaskCache() {
  statsCache.clear();
  listCache.clear();
}

export function getTaskStats(signal: AbortSignal) {
  return cached(statsCache, "overview", signal, fetchTaskStats);
}

async function fetchTaskStats(signal: AbortSignal) {
  const response = await api.get<{ data: TaskStats }>("/tasks/stats", {
    signal,
    params: { summary: 1 },
  });
  return response.data.data;
}

export function listTasks(query: string, signal: AbortSignal) {
  return cached(listCache, query, signal, (shared) =>
    fetchTasks(query, shared),
  );
}

async function fetchTasks(query: string, signal: AbortSignal) {
  const response = await api.get<{ data: TaskList }>("/tasks", {
    signal,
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
