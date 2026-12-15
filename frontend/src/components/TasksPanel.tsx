"use client";

import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  TablePagination,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authError } from "@/services/auth";
import {
  listTasks,
  priorities,
  removeTask,
  saveTask,
  statuses,
  type Task,
  type TaskInput,
} from "@/services/tasks";

import { WorkspaceBanner } from "./WorkspaceBanner";
import s from "./Workspace.module.css";
import { TaskStatus } from "./TaskStatus";
import { TaskComposer } from "./TaskComposer";
import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import EventOutlined from "@mui/icons-material/EventOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
type Editor = { kind: "edit" | "delete"; task: Task };
const priorityColors = {
  low: "default",
  medium: "warning",
  high: "error",
} as const;

export function TasksPanel() {
  const route = useSearchParams();
  const rawStatus = route.get("status") ?? "";
  const status = Object.hasOwn(statuses, rawStatus) ? rawStatus : "";
  const [localFilters, setFilters] = useState({
    search: "",
    priority: "",
    sort: "createdAt:desc",
    page: 0,
    limit: 10,
  });
  const filters = { ...localFilters, status };
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    tasks: Task[];
    total: number;
    error?: string;
  }>();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sortBy, order] = filters.sort.split(":");
  const params = new URLSearchParams({
    sortBy,
    order,
    page: String(filters.page + 1),
    limit: String(filters.limit),
  });
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  const query = params.toString();
  const key = `${query}#${revision}`;
  const current = result?.key === key ? result : undefined;

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const data = await listTasks(query);
        if (!controller.signal.aborted) setResult({ key, ...data });
      } catch (failure) {
        if (!controller.signal.aborted)
          setResult({ key, tasks: [], total: 0, error: authError(failure) });
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, key]);

  const changeFilters = ({
    status: nextStatus,
    ...update
  }: Partial<typeof filters>) => {
    if (nextStatus !== undefined) {
      const url = new URL(window.location.href);
      if (nextStatus) url.searchParams.set("status", nextStatus);
      else url.searchParams.delete("status");
      window.history.replaceState(null, "", url);
    }
    setFilters((previous) => ({ ...previous, page: 0, ...update }));
  };
  const open = (next: Editor) => {
    setError("");
    setEditor(next);
  };
  const task = editor?.task;

  async function submit(values: FormData) {
    if (!editor || pending) return;
    const title = String(values.get("title") ?? "").trim();
    if (editor.kind !== "delete" && !title) {
      setError("Enter a task title.");
      return;
    }
    setError("");
    setPending(true);
    try {
      if (editor.kind === "delete") await removeTask(editor.task._id);
      else
        await saveTask(
          {
            title,
            description: String(values.get("description") ?? ""),
            status: values.get("status") as TaskInput["status"],
            priority: values.get("priority") as TaskInput["priority"],
            dueDate: String(values.get("dueDate") ?? "") || null,
          },
          editor.task._id,
        );
      setNotice(editor.kind === "delete" ? "Task deleted." : "Task updated.");
      changeFilters({});
      setRevision((value) => value + 1);
      setEditor(null);
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setPending(false);
    }
  }

  return (
    <Stack spacing={3}>
      <WorkspaceBanner
        label="Task planner"
        title="My Tasks"
        visual={<ChecklistOutlined />}
      >
        <p>Plan your work and track deadlines.</p>
      </WorkspaceBanner>
      <TaskComposer
        initiallyOpen={route.get("compose") === "1"}
        onSaved={() => {
          setNotice("Task added.");
          changeFilters({});
          setRevision((value) => value + 1);
        }}
      />
      <div className={s.filters}>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "minmax(0,1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "2fr 1fr 1fr 1.5fr",
            },
          }}
        >
          <TextField
            label="Search tasks"
            value={filters.search}
            onChange={(event) => changeFilters({ search: event.target.value })}
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
          <TextField
            select
            label="Status"
            value={filters.status}
            onChange={(event) => changeFilters({ status: event.target.value })}
            slotProps={{
              inputLabel: { shrink: true },
              select: { displayEmpty: true },
            }}
          >
            <MenuItem value="">All statuses</MenuItem>
            {Object.entries(statuses).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Priority"
            value={filters.priority}
            onChange={(event) =>
              changeFilters({ priority: event.target.value })
            }
            slotProps={{
              inputLabel: { shrink: true },
              select: { displayEmpty: true },
            }}
          >
            <MenuItem value="">All priorities</MenuItem>
            {Object.entries(priorities).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Sort by"
            value={filters.sort}
            onChange={(event) => changeFilters({ sort: event.target.value })}
          >
            <MenuItem value="createdAt:desc">Newest first</MenuItem>
            <MenuItem value="createdAt:asc">Oldest first</MenuItem>
            <MenuItem value="dueDate:asc">Earliest due date</MenuItem>
            <MenuItem value="dueDate:desc">Latest due date</MenuItem>
            <MenuItem value="priority:desc">Highest priority</MenuItem>
            <MenuItem value="priority:asc">Lowest priority</MenuItem>
          </TextField>
        </Box>
        {(filters.search || filters.priority || filters.status) && (
          <Button
            sx={{ mt: 1 }}
            onClick={() =>
              changeFilters({ search: "", priority: "", status: "" })
            }
          >
            Clear filters
          </Button>
        )}
      </div>
      {!current ? (
        <Stack role="status" aria-label="Loading tasks">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} height={58} />
          ))}
        </Stack>
      ) : current.error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => setRevision((value) => value + 1)}
            >
              Retry
            </Button>
          }
        >
          {current.error}
        </Alert>
      ) : current.total === 0 ? (
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6">No tasks found</Typography>
          <Typography color="text.secondary">
            {filters.search || filters.status || filters.priority
              ? "Try a different search or filter."
              : "Add a task to get started."}
          </Typography>
        </Paper>
      ) : (
        <div>
          <div className={s.row}>
            <h2>
              {current.total} {current.total === 1 ? "task" : "tasks"}
            </h2>
          </div>
          <ul
            aria-label="My tasks"
            className={s.tasks}
            style={{ marginTop: 16 }}
          >
            {current.tasks.map((item, index) => (
              <li
                key={item._id}
                className={s.task}
                style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
              >
                <div className={s.row}>
                  <TaskStatus status={item.status} />
                  <Chip
                    variant="outlined"
                    size="small"
                    label={`${priorities[item.priority]} priority`}
                    color={priorityColors[item.priority]}
                  />
                </div>
                <h3>{item.title}</h3>
                {item.description && <p>{item.description}</p>}
                <div className={s.meta}>
                  <EventOutlined fontSize="small" />
                  {item.dueDate
                    ? `Due ${new Date(item.dueDate).toLocaleDateString(undefined, { timeZone: "UTC", dateStyle: "medium" })}`
                    : "No due date"}
                </div>
                <div className={s.actions}>
                  <Button
                    startIcon={<EditOutlined />}
                    aria-label={`Edit ${item.title}`}
                    onClick={() => open({ kind: "edit", task: item })}
                  >
                    Edit
                  </Button>
                  <Button
                    startIcon={<DeleteOutlined />}
                    color="error"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => open({ kind: "delete", task: item })}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          {!current.tasks.length && <p>No tasks on this page.</p>}
          <TablePagination
            sx={{
              "& .MuiToolbar-root": {
                flexWrap: "wrap",
                justifyContent: "center",
                px: 0,
              },
              "& .MuiTablePagination-spacer": { display: "none" },
            }}
            component="div"
            count={current.total}
            page={Math.min(
              filters.page,
              Math.max(0, Math.ceil(current.total / filters.limit) - 1),
            )}
            rowsPerPage={filters.limit}
            rowsPerPageOptions={[10, 20, 50]}
            onPageChange={(_, page) => changeFilters({ page })}
            onRowsPerPageChange={(event) =>
              changeFilters({ limit: Number(event.target.value) })
            }
          />
        </div>
      )}
      <Dialog
        slotProps={{ paper: { className: s.dialog } }}
        open={editor !== null}
        onClose={() => {
          if (!pending) setEditor(null);
        }}
        fullWidth
        maxWidth="sm"
        aria-labelledby="task-dialog-title"
      >
        {editor && (
          <Box
            component="form"
            onSubmit={(event) => {
              event.preventDefault();
              void submit(new FormData(event.currentTarget));
            }}
          >
            <DialogTitle id="task-dialog-title">
              {editor.kind === "delete" ? "Delete task?" : "Edit task"}
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ pt: 1 }}>
                {error && <Alert severity="error">{error}</Alert>}
                {editor.kind === "delete" ? (
                  <Typography sx={{ overflowWrap: "anywhere" }}>
                    Delete “{task?.title}”? This can’t be undone.
                  </Typography>
                ) : (
                  <>
                    <TextField
                      name="title"
                      label="Title"
                      autoFocus
                      required
                      disabled={pending}
                      defaultValue={task?.title ?? ""}
                      slotProps={{ htmlInput: { maxLength: 150 } }}
                    />
                    <TextField
                      name="description"
                      label="Description"
                      multiline
                      minRows={3}
                      disabled={pending}
                      defaultValue={task?.description ?? ""}
                      slotProps={{ htmlInput: { maxLength: 4000 } }}
                    />
                    <TextField
                      name="status"
                      select
                      label="Status"
                      defaultValue={task?.status ?? "pending"}
                      disabled={pending}
                    >
                      {Object.entries(statuses).map(([value, label]) => (
                        <MenuItem key={value} value={value}>
                          {label}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      name="priority"
                      select
                      label="Priority"
                      defaultValue={task?.priority ?? "medium"}
                      disabled={pending}
                    >
                      {Object.entries(priorities).map(([value, label]) => (
                        <MenuItem key={value} value={value}>
                          {label}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      name="dueDate"
                      label="Due date"
                      type="date"
                      disabled={pending}
                      defaultValue={task?.dueDate?.slice(0, 10) ?? ""}
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: { min: "0001-01-01", max: "9999-12-31" },
                      }}
                    />
                  </>
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button disabled={pending} onClick={() => setEditor(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                loading={pending}
                color={editor.kind === "delete" ? "error" : "primary"}
              >
                {editor.kind === "delete" ? "Delete task" : "Save task"}
              </Button>
            </DialogActions>
          </Box>
        )}
      </Dialog>
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={4500}
        onClose={() => setNotice("")}
      >
        <Alert severity="success" onClose={() => setNotice("")}>
          {notice}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
