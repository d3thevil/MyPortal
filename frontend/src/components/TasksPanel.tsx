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
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authError } from "@/services/auth";
import {
  listTasks,
  priorities,
  removeTask,
  statuses,
  type Task,
} from "@/services/tasks";

import { WorkspaceBanner } from "./WorkspaceBanner";
import s from "./Workspace.module.css";
import { TaskStatus } from "./TaskStatus";
import SearchRounded from "@mui/icons-material/SearchRounded";
import TuneRounded from "@mui/icons-material/TuneRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import ui from "./TaskTools.module.css";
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
  const [showFilters, setShowFilters] = useState(false);
  const activeCount = [
    status,
    filters.priority,
    filters.sort !== "createdAt:desc",
  ].filter(Boolean).length;
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    tasks: Task[];
    total: number;
    error?: string;
  }>();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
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

  function savedEdit() {
    setNotice("Task updated.");
    changeFilters({});
    setRevision((value) => value + 1);
    setEditor(null);
  }
  async function submitDelete() {
    if (!task || editor?.kind !== "delete" || pending) return;
    setError("");
    setPending(true);
    try {
      await removeTask(task._id);
      setNotice("Task deleted.");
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
      <section className={ui.finder} aria-label="Search and filter tasks">
        <div className={ui.bar}>
          <span className={ui.lens}>
            <SearchRounded />
          </span>
          <input
            aria-label="Search tasks"
            placeholder="Search tasks…"
            maxLength={100}
            value={filters.search}
            onChange={(e) => changeFilters({ search: e.target.value })}
          />
          {filters.search && (
            <IconButton
              aria-label="Clear search"
              onClick={() => changeFilters({ search: "" })}
            >
              <CloseRounded />
            </IconButton>
          )}
          <button
            type="button"
            className={ui.toggle}
            aria-expanded={showFilters}
            aria-controls="task-filters"
            onClick={() => setShowFilters((open) => !open)}
          >
            <TuneRounded fontSize="small" /> Filters{" "}
            {activeCount > 0 && <span>{activeCount}</span>}
          </button>
        </div>
        <div id="task-filters" hidden={!showFilters} className={ui.controls}>
          {(["status", "priority"] as const).map((kind) => (
            <label key={kind}>
              {kind === "status" ? "Status" : "Priority"}
              <select
                value={filters[kind]}
                onChange={(e) => changeFilters({ [kind]: e.target.value })}
              >
                <option value="">All</option>
                {Object.entries(kind === "status" ? statuses : priorities).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ),
                )}
              </select>
            </label>
          ))}
          <label>
            Sort by
            <select
              value={filters.sort}
              onChange={(e) => changeFilters({ sort: e.target.value })}
            >
              <option value="createdAt:desc">Newest first</option>
              <option value="createdAt:asc">Oldest first</option>
              <option value="dueDate:asc">Earliest due date</option>
              <option value="dueDate:desc">Latest due date</option>
              <option value="priority:desc">Highest priority</option>
              <option value="priority:asc">Lowest priority</option>
            </select>
          </label>
          <Button
            disabled={
              !filters.search &&
              !filters.priority &&
              !filters.status &&
              filters.sort === "createdAt:desc"
            }
            onClick={() =>
              changeFilters({
                search: "",
                priority: "",
                status: "",
                sort: "createdAt:desc",
              })
            }
          >
            Clear filters
          </Button>
        </div>
      </section>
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
        slotProps={{
          paper: { className: editor?.kind === "edit" ? ui.editor : s.dialog },
        }}
        open={!!editor}
        onClose={() => {
          if (!pending && !savingEdit) setEditor(null);
        }}
        fullWidth
        maxWidth={editor?.kind === "edit" ? "md" : "sm"}
        aria-labelledby="task-dialog-title"
      >
        {editor?.kind === "edit" && (
          <TaskComposer
            key={editor.task._id}
            task={editor.task}
            initiallyOpen
            onSaved={savedEdit}
            onCancel={() => setEditor(null)}
            onSaving={setSavingEdit}
          />
        )}
        {editor?.kind === "delete" && (
          <Box
            component="form"
            onSubmit={(event) => {
              event.preventDefault();
              void submitDelete();
            }}
          >
            <DialogTitle id="task-dialog-title">Delete task?</DialogTitle>
            <DialogContent>
              {error && <Alert severity="error">{error}</Alert>}
              <Typography sx={{ overflowWrap: "anywhere" }}>
                Delete “{editor.task.title}”? This can’t be undone.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button disabled={pending} onClick={() => setEditor(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                loading={pending}
                color="error"
              >
                Delete task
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
