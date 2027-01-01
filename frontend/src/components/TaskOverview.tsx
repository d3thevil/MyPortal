"use client";
import { Alert, Button, CircularProgress } from "@mui/material";
import { memo, useEffect, useState } from "react";
import { authError } from "@/services/auth";
import { getTaskStats, type TaskStats } from "@/services/tasks";
import { PortalLink } from "./PortalLink";
import List from "@mui/icons-material/AssignmentRounded";
import Clock from "@mui/icons-material/WatchLaterRounded";
import Play from "@mui/icons-material/PlayCircleRounded";
import Flag from "@mui/icons-material/FlagRounded";
import { ProgressOrbit } from "./WorkspaceBanner";
import s from "./TaskOverview.module.css";
type Result = { data: TaskStats } | { error: string };
export const TaskOverview = memo(function TaskOverview({
  name,
  revision,
  status,
  onSelect,
}: {
  name: string;
  revision: number;
  status: string;
  onSelect: (filters: {
    status: string;
    priority: string;
    search: string;
  }) => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();

  useEffect(() => {
    const controller = new AbortController();
    void getTaskStats(controller.signal).then(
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
          <PortalLink href="/profile">Hi {name} 👋</PortalLink>
          <h1>My Tasks</h1>
          <p>Stay on track and get things done!</p>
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
          {items.map(([label, value, count], index) => (
            <button
              key={label}
              type="button"
              aria-pressed={status === value}
              onClick={() =>
                onSelect({ status: value, priority: "", search: "" })
              }
            >
              {
                [
                  <List key="list" />,
                  <Clock key="clock" />,
                  <Play key="play" />,
                  <Flag key="flag" />,
                ][index]
              }
              <span>{label}</span>
              <strong>{count ?? "–"}</strong>
            </button>
          ))}
        </div>
      )}
      <div aria-hidden="true" className={s.art} />
    </section>
  );
});
