"use client";

import {
  Alert,
  Button,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { authError } from "@/services/auth";
import { getTaskStats, type TaskStats } from "@/services/tasks";
import { PortalLink } from "./PortalLink";

import { WorkspaceBanner } from "./WorkspaceBanner";
import s from "./Workspace.module.css";
import { ProgressOrbit } from "./WorkspaceBanner";
import ArrowForward from "@mui/icons-material/ArrowForward";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import { TaskStatus } from "./TaskStatus";
type Result = { data: TaskStats } | { error: string };

export function TaskOverview({
  name,
  email,
  createdAt,
}: {
  name: string;
  email: string;
  createdAt: string;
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
  }, [attempt]);

  const stats = result && "data" in result ? result.data : undefined;
  const next = !stats
    ? ["/tasks", "Open My Tasks"]
    : stats.inProgress
      ? ["/tasks?status=in_progress", "Continue in-progress work"]
      : stats.pending
        ? ["/tasks?status=pending", "Review pending tasks"]
        : [
            "/tasks?compose=1",
            stats.total ? "Start another task" : "Create your first task",
          ];
  return (
    <Stack spacing={3}>
      <WorkspaceBanner
        label="Dashboard"
        title={`Welcome, ${name}`}
        visual={
          stats ? (
            <ProgressOrbit value={stats.completionPercentage} />
          ) : (
            <ChecklistOutlined />
          )
        }
      >
        <p>
          {stats?.total
            ? `${stats.completed} of ${stats.total} tasks complete`
            : stats
              ? "Add your first task to start tracking progress."
              : "Your task overview"}
        </p>
        <Button
          component={PortalLink}
          href={next[0]}
          className={s.action}
          endIcon={<ArrowForward />}
        >
          {next[1]}
        </Button>
        <Button component={PortalLink} href="/shop" className={s.action}>
          Browse demo shop
        </Button>
      </WorkspaceBanner>
      {!result ? (
        <Stack role="status" spacing={1}>
          <Typography color="text.secondary">Loading task overview…</Typography>
          <LinearProgress aria-label="Loading task overview" />
        </Stack>
      ) : "error" in result ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => {
                setResult(undefined);
                setAttempt((value) => value + 1);
              }}
            >
              Retry
            </Button>
          }
        >
          {result.error}
        </Alert>
      ) : (
        <section>
          <div className={s.sectionHeading}>
            <h2>Task overview</h2>
            <p>Select a status to see its tasks.</p>
          </div>
          <Metrics stats={result.data} />
        </section>
      )}
      <div className={s.grid}>
        {stats && (
          <section className={s.panel}>
            <h2>
              <ChecklistOutlined />
              Recently added
            </h2>
            {stats.recentTasks.length === 0 ? (
              <p>Your latest tasks will appear here as you add them.</p>
            ) : (
              <ul className={s.recent}>
                {stats.recentTasks.map((task) => (
                  <li key={task._id}>
                    <div>
                      <b>{task.title}</b>
                      {task.dueDate && (
                        <small>
                          Due{" "}
                          {new Date(task.dueDate).toLocaleDateString(
                            undefined,
                            { dateStyle: "medium", timeZone: "UTC" },
                          )}
                        </small>
                      )}
                    </div>
                    <TaskStatus status={task.status} />
                  </li>
                ))}
              </ul>
            )}
            <Button
              component={PortalLink}
              href={stats.total ? "/tasks" : "/tasks?compose=1"}
              endIcon={<ArrowForward />}
            >
              {stats.total ? "View all tasks" : "Get started"}
            </Button>
          </section>
        )}
        <section className={s.panel}>
          <h2>
            <PersonOutlined />
            Account details
          </h2>
          <dl>
            {[
              ["Full name", name],
              ["Email address", email],
              [
                "Account created",
                new Date(createdAt).toLocaleDateString(undefined, {
                  dateStyle: "long",
                }),
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Button
            component={PortalLink}
            href="/profile"
            endIcon={<ArrowForward />}
          >
            My Profile
          </Button>
        </section>
      </div>
    </Stack>
  );
}
function Metrics({ stats }: { stats: TaskStats }) {
  const items = [
    ["Total tasks", stats.total, "all"],
    ["Pending", stats.pending, "pending"],
    ["In progress", stats.inProgress, "in_progress"],
    ["Completed", stats.completed, "completed"],
  ] as const;
  return (
    <div className={s.metrics}>
      {items.map(([label, count, color], index) => (
        <PortalLink
          href={color === "all" ? "/tasks" : `/tasks?status=${color}`}
          aria-label={`View ${label.toLowerCase()}: ${count}`}
          key={label}
          className={`${s.metric} ${s[color]}`}
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <div className={s.metricLabel}>
            {label}
            <ArrowForward aria-hidden="true" fontSize="small" />
          </div>
          <strong className={s.metricCount}>{count}</strong>
          <span aria-hidden="true">
            <i
              style={{
                width: `${stats.total ? (count / stats.total) * 100 : 0}%`,
              }}
            />
          </span>
        </PortalLink>
      ))}
    </div>
  );
}
