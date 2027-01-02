"use client";

import {
  Alert,
  Box,
  Button,
  Checkbox,
  Collapse,
  useMediaQuery,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Skeleton,
  Snackbar,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authError } from "@/services/auth";
import {
  listTasks,
  setTaskStatus,
  priorities,
  removeTask,
  statuses,
  type Task,
} from "@/services/tasks";

import { TaskOverview } from "./TaskOverview";
import s from "./Workspace.module.css";
import Flag from "@mui/icons-material/FlagRounded";
import Sort from "@mui/icons-material/TuneRounded";
import Restore from "@mui/icons-material/RestartAltRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import AddRounded from "@mui/icons-material/AddRounded";
import TuneRounded from "@mui/icons-material/FilterAltOutlined";
import CloseRounded from "@mui/icons-material/CloseRounded";
import ui from "./TaskTools.module.css";
import dynamic from "next/dynamic";
import EventOutlined from "@mui/icons-material/EventOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
const TaskComposer = dynamic(
  () => import("./TaskComposer").then((mod) => mod.TaskComposer),
  { loading: () => <Skeleton height={96} /> },
);
type Editor = { kind: "edit" | "delete"; task: Task };
export function DashboardPanel({ name }: { name: string }) {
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
  const [showSearch, setShowSearch] = useState(false);
  const [composing, setComposing] = useState(route.get("compose") === "1");
  const [changing, setChanging] = useState(false);
  const [failure, setFailure] = useState("");
  async function toggle(item: Task) {
    setChanging(true);
    setFailure("");
    try {
      await setTaskStatus(
        item._id,
        item.status === "completed" ? "pending" : "completed",
      );
      if (current?.tasks.length === 1 && status) changeFilters({});
      setRevision((v) => v + 1);
    } catch (e) {
      setFailure(authError(e));
    } finally {
      setChanging(false);
    }
  }
  const duration = useMediaQuery("(prefers-reduced-motion: reduce)") ? 0 : 240;
  // Consume explicit Add a task shortcuts once, without reopening on reload.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("compose") !== "1") return;
    url.searchParams.delete("compose");
    window.history.replaceState(null, "", url);
  }, []);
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
  const searchDelay = filters.search.trim() ? 250 : 0;

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const data = await listTasks(query, controller.signal);
        if (!controller.signal.aborted) setResult({ key, ...data });
      } catch (failure) {
        if (!controller.signal.aborted)
          setResult({ key, tasks: [], total: 0, error: authError(failure) });
      }
    }, searchDelay);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, key, searchDelay]);

  const changeFilters = useCallback(
    ({ status: nextStatus, ...update }: Partial<typeof filters>) => {
      if (nextStatus !== undefined) {
        const url = new URL(window.location.href);
        if (nextStatus) url.searchParams.set("status", nextStatus);
        else url.searchParams.delete("status");
        window.history.replaceState(null, "", url);
      }
      setFilters((previous) => ({ ...previous, page: 0, ...update }));
    },
    [],
  );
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
    <Stack spacing={3} className={ui.board}>
      <TaskOverview
        name={name}
        revision={revision}
        status={status}
        onSelect={changeFilters}
      />
      <Stack spacing={2} className={s.panel}>
        <section className={ui.finder} aria-label="Task tools">
          <div className={ui.bar}>
            <h2>
              Task list{" "}
              {current && !current.error && <span>{current.total}</span>}
            </h2>
            <button
              type="button"
              className={ui.toggle}
              aria-controls="task-search"
              aria-expanded={showSearch}
              onClick={() => {
                if (showSearch && filters.search) changeFilters({ search: "" });
                setShowSearch(!showSearch);
              }}
            >
              {showSearch ? (
                <CloseRounded fontSize="small" />
              ) : (
                <SearchRounded fontSize="small" />
              )}{" "}
              Search
            </button>
            <button
              type="button"
              className={ui.toggle}
              aria-expanded={showFilters}
              aria-controls="task-filters"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? (
                <CloseRounded fontSize="small" />
              ) : (
                <TuneRounded fontSize="small" />
              )}{" "}
              Filters
              {activeCount > 0 && <span>{activeCount}</span>}
            </button>
            <button
              type="button"
              className={`${ui.toggle} ${ui.create}`}
              aria-label={composing ? "Close new task" : "New task"}
              aria-controls="new-task-panel"
              aria-expanded={composing}
              onClick={() => setComposing(!composing)}
            >
              {composing ? (
                <CloseRounded fontSize="small" />
              ) : (
                <AddRounded fontSize="small" />
              )}{" "}
              New Task
            </button>
          </div>
          <Collapse
            id="task-search"
            in={showSearch}
            timeout={duration}
            unmountOnExit
            inert={!showSearch}
          >
            <div className={ui.search}>
              <span className={ui.lens}>
                <SearchRounded />
              </span>
              <input
                autoFocus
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
            </div>
          </Collapse>
          <Collapse
            id="new-task-panel"
            in={composing}
            timeout={duration}
            unmountOnExit
            inert={!composing}
          >
            <TaskComposer
              initiallyOpen
              onCancel={() => setComposing(false)}
              onSaved={(again) => {
                if (!again) setComposing(false);

                setNotice("Task added.");
                changeFilters({
                  search: "",
                  status: "",
                  priority: "",
                  sort: "createdAt:desc",
                });
                setRevision((value) => value + 1);
              }}
            />
          </Collapse>
          <Collapse
            id="task-filters"
            in={showFilters}
            timeout={duration}
            unmountOnExit
            inert={!showFilters}
          >
            <div className={ui.controls}>
              {(["status", "priority"] as const).map((kind) => (
                <label key={kind}>
                  {kind === "priority" ? <Flag /> : <EventOutlined />}
                  {kind === "status" ? "Status" : "Priority"}
                  <select
                    value={filters[kind]}
                    onChange={(e) => changeFilters({ [kind]: e.target.value })}
                  >
                    <option value="">All</option>
                    {Object.entries(
                      kind === "status" ? statuses : priorities,
                    ).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                <Sort /> Sort by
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
                startIcon={<Restore />}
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
          </Collapse>
        </section>
        {failure && (
          <Alert severity="error" onClose={() => setFailure("")}>
            {failure}
          </Alert>
        )}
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
          <section className={ui.empty}>
            <div aria-hidden="true" />
            <h3>
              {filters.search || filters.priority || status
                ? "No matching tasks"
                : "No tasks yet"}
            </h3>
            {filters.search || filters.priority || status ? (
              <>
                <p>Try a different search or filter.</p>
                <Button
                  startIcon={<Restore />}
                  onClick={() =>
                    changeFilters({ search: "", status: "", priority: "" })
                  }
                >
                  Clear filters
                </Button>
              </>
            ) : (
              <>
                <p>Add a task to get started.</p>
                {!composing && (
                  <Button
                    className={ui.create}
                    startIcon={<AddRounded />}
                    onClick={() => setComposing(true)}
                  >
                    Add Your First Task
                  </Button>
                )}
              </>
            )}
          </section>
        ) : (
          <div>
            <ul aria-label="Tasks" className={ui.list}>
              {current.tasks.map((item, index) => (
                <li
                  key={item._id}
                  className={ui.task}
                  data-status={item.status}
                  style={{ animationDelay: `${Math.min(index, 6) * 35}ms` }}
                >
                  <Checkbox
                    disabled={changing}
                    checked={item.status === "completed"}
                    slotProps={{
                      input: {
                        "aria-label": `${item.status === "completed" ? "Reopen" : "Complete"} ${item.title}`,
                      },
                    }}
                    onChange={() => void toggle(item)}
                  />
                  <div className={ui.copy}>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                  </div>
                  <span className={ui.pill} data-tone={item.priority}>
                    <Flag />
                    {priorities[item.priority]}
                  </span>
                  <span className={ui.date}>
                    <EventOutlined fontSize="small" />
                    {item.dueDate
                      ? `Due ${new Date(item.dueDate).toLocaleDateString(undefined, { timeZone: "UTC", dateStyle: "medium" })}`
                      : "No due date"}
                  </span>
                  <span className={ui.pill} data-tone={item.status}>
                    {statuses[item.status]}
                  </span>
                  <div className={ui.actions}>
                    <IconButton
                      disabled={changing}
                      aria-label={`Edit ${item.title}`}
                      onClick={() => open({ kind: "edit", task: item })}
                    >
                      <EditOutlined />
                    </IconButton>
                    <IconButton
                      disabled={changing}
                      color="error"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => open({ kind: "delete", task: item })}
                    >
                      <DeleteOutlined />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
            {!current.tasks.length && <p>No tasks on this page.</p>}
            {current.total > 10 && (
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
            )}
          </div>
        )}
      </Stack>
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
