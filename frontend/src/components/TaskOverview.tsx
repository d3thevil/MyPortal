"use client";

import {
  Alert,
  Box,
  Button,
  Card,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { authError } from "@/services/auth";
import { getTaskStats, statuses, type TaskStats } from "@/services/tasks";
import { PortalLink } from "./PortalLink";

type Result = { data: TaskStats } | { error: string };

export function TaskOverview() {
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
  }, [attempt]);

  return (
    <Stack
      component="section"
      aria-labelledby="task-overview-heading"
      spacing={2}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <Typography id="task-overview-heading" component="h2" variant="h5">
          Task overview
        </Typography>
        <Button component={PortalLink} href="/tasks" variant="outlined">
          My Tasks
        </Button>
      </Stack>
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
        <OverviewContent stats={result.data} />
      )}
    </Stack>
  );
}

function OverviewContent({ stats }: { stats: TaskStats }) {
  const breakdown = [
    { label: "Pending", count: stats.pending, color: "text.secondary" },
    { label: "In progress", count: stats.inProgress, color: "info.main" },
    { label: "Completed", count: stats.completed, color: "success.main" },
  ];

  return (
    <>
      <Box
        component="dl"
        sx={{
          m: 0,
          display: "grid",
          gap: 2,
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
        }}
      >
        {[{ label: "Total tasks", count: stats.total }, ...breakdown].map(
          ({ label, count }) => (
            <Card component="div" key={label} sx={{ p: 2 }}>
              <Typography component="dt" variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography
                component="dd"
                variant="h4"
                sx={{ m: 0, fontWeight: 700 }}
              >
                {count}
              </Typography>
            </Card>
          ),
        )}
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "repeat(2, minmax(0, 1fr))",
          },
        }}
      >
        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2}>
            <Typography component="h3" variant="h6">
              Task status breakdown
            </Typography>
            <Typography color="text.secondary">
              {stats.completed} of {stats.total} tasks completed (
              {stats.completionPercentage}%).
            </Typography>
            <Stack
              direction="row"
              aria-hidden="true"
              sx={{
                height: 12,
                bgcolor: "action.selected",
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              {stats.total > 0 &&
                breakdown.map(
                  ({ label, count, color }) =>
                    count > 0 && (
                      <Box key={label} sx={{ flex: count, bgcolor: color }} />
                    ),
                )}
            </Stack>
            <Stack
              component="ul"
              spacing={1}
              sx={{ m: 0, p: 0, listStyle: "none" }}
            >
              {breakdown.map(({ label, count, color }) => (
                <Stack
                  component="li"
                  key={label}
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center" }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      bgcolor: color,
                    }}
                  />
                  <Typography>
                    {label}: {count}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Card>
        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2}>
            <Typography component="h3" variant="h6">
              Recently added
            </Typography>
            {stats.recentTasks.length === 0 ? (
              <Typography color="text.secondary">
                No tasks yet. Add one from My Tasks to get started.
              </Typography>
            ) : (
              <Stack
                component="ul"
                spacing={1}
                sx={{
                  m: 0,
                  p: 0,
                  listStyle: "none",
                  "& > li + li": {
                    pt: 1,
                    borderTop: 1,
                    borderColor: "divider",
                  },
                }}
              >
                {stats.recentTasks.map((task) => (
                  <Box
                    component="li"
                    key={task._id}
                    sx={{ overflowWrap: "anywhere" }}
                  >
                    <Typography sx={{ fontWeight: 600 }}>
                      {task.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {statuses[task.status]}
                      {task.dueDate &&
                        ` · Due ${new Date(task.dueDate).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" })}`}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Stack>
        </Card>
      </Box>
    </>
  );
}
