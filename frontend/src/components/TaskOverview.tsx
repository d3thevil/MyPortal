"use client";
import { Alert, Button, CircularProgress } from "@mui/material";
import { memo, useEffect, useState } from "react";
import { authError } from "@/services/auth";
import { getTaskStats, type TaskStats } from "@/services/tasks";
import { PortalLink } from "./PortalLink";
import List from "@mui/icons-material/AssignmentRounded";
import Clock from "@mui/icons-material/WatchLaterRounded";
import Play from "@mui/icons-material/PlayCircleRounded";
import Check from "@mui/icons-material/CheckCircleRounded";
import { ProgressOrbit, WorkspaceBanner } from "./WorkspaceBanner";
import w from "./Workspace.module.css";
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
    ["All tasks", "", stats?.total, List, "var(--mui-palette-primary-main)"],
    ["Pending", "pending", stats?.pending, Clock, "#ffca75"],
    ["In progress", "in_progress", stats?.inProgress, Play, "#88ddff"],
    ["Completed", "completed", stats?.completed, Check, "#72ffd0"],
  ] as const;
  return (
    <section className={s.overview} aria-label="Task dashboard">
      <WorkspaceBanner
        label="Dashboard"
        title="My Tasks"
        visual={
          stats ? (
            <ProgressOrbit value={stats.completionPercentage} />
          ) : !result ? (
            <CircularProgress size={28} aria-label="Loading task overview" />
          ) : (
            <List />
          )
        }
      >
        <p>
          Welcome back,{" "}
          <PortalLink className={s.profile} href="/profile">
            {name}
          </PortalLink>
          .
        </p>
      </WorkspaceBanner>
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
        <div className={w.metrics}>
          {items.map(([label, value, count, Icon, color]) => (
            <button
              className={`${w.metric} ${s.card}`}
              key={label}
              type="button"
              aria-pressed={status === value}
              onClick={() =>
                onSelect({ status: value, priority: "", search: "" })
              }
            >
              <div className={w.metricLabel}>
                {label}
                <Icon style={{ color }} />
              </div>
              <strong className={w.metricCount}>{count ?? "–"}</strong>
              <span aria-hidden="true">
                <i
                  style={{
                    background: color,
                    width: `${stats?.total && count ? (count / stats.total) * 100 : 0}%`,
                  }}
                />
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
});
