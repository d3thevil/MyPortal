"use client";
import { Alert, Button, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import { authError } from "@/services/auth";
import { getTaskStats, type TaskStats } from "@/services/tasks";
import { PortalLink } from "./PortalLink";
import { ProgressOrbit } from "./WorkspaceBanner";
import s from "./TaskOverview.module.css";
type Result = { data: TaskStats } | { error: string };
export function TaskOverview({
  name,
  revision,
  status,
  onSelect,
}: {
  name: string;
  revision: number;
  status: string;
  onSelect: (status: string) => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();

  useEffect(() => {
    const controller = new AbortController();
    void getTaskStats().then(
      (data) => {
        if (!controller.signal.aborted) setResult({ data });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setResult({ error: authError(error) });
      },
    );
    return () => controller.abort();
  }, [attempt, revision]);

  const stats = result && "data" in result ? result.data : undefined;

  const items = [
    ["All tasks", "", stats?.total],
    ["Pending", "pending", stats?.pending],
    ["In progress", "in_progress", stats?.inProgress],
    ["Completed", "completed", stats?.completed],
  ] as const;
  return (
    <section className={s.overview} aria-label="Task dashboard">
      <div className={s.intro}>
        <div>
          <PortalLink href="/profile">{name} ↗</PortalLink>
          <h1>Dashboard</h1>
          <p>
            {stats?.total
              ? `${stats.completed} of ${stats.total} tasks complete`
              : stats
                ? "Add your first task below."
                : "Your task overview"}
          </p>
        </div>
        <div className={s.progress}>
          {stats ? (
            <ProgressOrbit value={stats.completionPercentage} />
          ) : !result ? (
            <CircularProgress size={28} aria-label="Loading task overview" />
          ) : null}
        </div>
      </div>
      {result && "error" in result ? (
        <Alert
          severity="error"
          action={
            <Button onClick={() => setAttempt((v) => v + 1)}>Retry</Button>
          }
        >
          {result.error}
        </Alert>
      ) : (
        <div className={s.metrics}>
          {items.map(([label, value, count]) => (
            <button
              key={label}
              type="button"
              aria-pressed={status === value}
              onClick={() => onSelect(value)}
            >
              <span>{label}</span>
              <strong>{count ?? "–"}</strong>
              <i aria-hidden="true">
                <b
                  style={{
                    width: `${stats?.total && count ? (count / stats.total) * 100 : 0}%`,
                  }}
                />
              </i>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
